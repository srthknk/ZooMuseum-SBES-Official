import asyncio
import hashlib
import unittest

from fastapi import HTTPException
from fastapi.security import HTTPAuthorizationCredentials
from pydantic import ValidationError

from backend import server


class FakeSessions:
    def __init__(self):
        self.documents = []

    async def insert_one(self, document):
        self.documents.append(document)

    async def find_one(self, query):
        token_hash = query["token_hash"]
        valid_after = query["expires_at"]["$gt"]
        return next(
            (
                document
                for document in self.documents
                if document["token_hash"] == token_hash
                and document["expires_at"] > valid_after
            ),
            None,
        )

    async def delete_one(self, query):
        initial_count = len(self.documents)
        self.documents = [
            document
            for document in self.documents
            if document["session_id"] != query["session_id"]
        ]
        return type("DeleteResult", (), {"deleted_count": initial_count - len(self.documents)})()


class AdminSecurityTests(unittest.TestCase):
    def test_password_hash_and_legacy_upgrade_detection(self):
        password = "SecureTestPass!2026"
        password_hash = server.hash_admin_password(password)

        self.assertNotEqual(password_hash, server.hash_admin_password(password))
        self.assertEqual(server.verify_admin_password(password, password_hash), (True, False))
        self.assertEqual(server.verify_admin_password("incorrect", password_hash), (False, False))

        legacy_hash = hashlib.sha256(password.encode("utf-8")).hexdigest()
        self.assertEqual(server.verify_admin_password(password, legacy_hash), (True, True))

    def test_maintenance_and_payment_inputs_are_validated(self):
        self.assertEqual(
            server.MaintenanceUpdate(status="due", next_billing_date="2026-12-31").status,
            "due",
        )
        self.assertEqual(server.PaymentCreate(amount=25, note="  Hosting  ").note, "Hosting")

        with self.assertRaises(ValidationError):
            server.MaintenanceUpdate(status="unknown")
        with self.assertRaises(ValidationError):
            server.PaymentCreate(
                amount=25,
                note="Hosting",
                image_url="data:image/svg+xml;base64,PHN2Zz4=",
            )

    def test_admin_session_is_hashed_and_revocable(self):
        previous_collection = server.admin_sessions_collection
        sessions = FakeSessions()
        server.admin_sessions_collection = sessions
        try:
            async def exercise_session():
                token = await server.create_admin_session("test-admin")
                stored_session = sessions.documents[0]
                self.assertNotIn("token", stored_session)
                self.assertNotIn(token, stored_session.values())

                authorization = HTTPAuthorizationCredentials(
                    scheme="Bearer",
                    credentials=token,
                )
                active_session = await server.verify_admin_token(authorization)
                await server.admin_logout(active_session)

                with self.assertRaises(HTTPException) as error:
                    await server.verify_admin_token(authorization)
                self.assertEqual(error.exception.status_code, 401)

            asyncio.run(exercise_session())
        finally:
            server.admin_sessions_collection = previous_collection

    def test_maintenance_login_requires_acknowledgement(self):
        login = server.MaintenanceAdminLogin(
            username="test-admin",
            password="SecureTestPass!2026",
            accepted_conditions=False,
        )
        with self.assertRaises(HTTPException) as error:
            asyncio.run(server.maintenance_admin_login(login))
        self.assertEqual(error.exception.status_code, 400)


if __name__ == "__main__":
    unittest.main()
