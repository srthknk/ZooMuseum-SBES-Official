import React, { useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import './MaintenancePopup.css';

const MaintenancePopup = ({ backendUrl = null, isDark = false }) => {
  const [status, setStatus] = useState(null);
  const [isVisible, setIsVisible] = useState(false);
  const location = useLocation();

  const isMaintenanceAdminPage = location.pathname === '/maintenance';

  // Determine backend URL
  const BACKEND_URL = backendUrl || (() => {
    if (process.env.NODE_ENV === 'development') {
      return 'http://localhost:8000';
    }
    if (process.env.REACT_APP_BACKEND_URL) {
      return process.env.REACT_APP_BACKEND_URL;
    }
    if (window.location.hostname.includes('vercel.app')) {
      return 'https://zoomuseumsbes.onrender.com';
    }
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      return 'http://localhost:8000';
    }
    return 'http://localhost:8000';
  })();

  const checkMaintenanceStatus = useCallback(async () => {
    try {
      // Call the backend API endpoint for public status
      const response = await fetch(`${BACKEND_URL}/api/maintenance/status`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setStatus(data);
          const shouldShow = data.show_popup === true;
          setIsVisible(shouldShow);
        }
      } else {
        console.error('Error fetching maintenance status:', response.status);
        setIsVisible(false);
      }
    } catch (error) {
      console.error('Error fetching maintenance status:', error);
      setIsVisible(false);
    }
  }, [BACKEND_URL]);

  useEffect(() => {
    if (isMaintenanceAdminPage) {
      setIsVisible(false);
      return undefined;
    }

    checkMaintenanceStatus();
    const interval = setInterval(checkMaintenanceStatus, 30000);

    return () => clearInterval(interval);
  }, [checkMaintenanceStatus, isMaintenanceAdminPage]);

  if (isMaintenanceAdminPage) {
    return null;
  }

  const closePopup = () => {
    // Only allow closing if closable is true (not unpaid status)
    if (status?.closable === false) {
      return; // Do nothing - cannot close when unpaid
    }
    setIsVisible(false);
  };

  // Don't render if no status data or shouldn't show
  if (!status || !isVisible) return null;

  const statusType = status?.status === 'unpaid' || status?.status === 'due'
    ? status.status
    : 'paid';
  const isUnpaid = statusType === 'unpaid';
  const isDue = statusType === 'due';
  const closable = status?.closable !== false;
  const severityClass = isUnpaid ? 'severity-critical' : isDue ? 'severity-warning' : 'severity-normal';
  const title = isUnpaid ? 'Service action required' : isDue ? 'Maintenance payment due' : 'Service notice';
  const amountDue = status?.charges == null ? null : Number(status.charges);
  const nextBillingDate = status?.next_billing_date ? new Date(status.next_billing_date) : null;
  const popupMessage = (status?.message || 'Please contact the administrator for assistance.')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\n{2,}/g, '\n');

  return (
    <div className="maintenance-popup-overlay-premium">
      <section
        className={`maintenance-popup-container-premium ${severityClass} ${isDark ? 'theme-dark' : 'theme-light'}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="maintenance-popup-title"
        aria-describedby="maintenance-popup-message"
      >
        <div className="popup-top-accent" aria-hidden="true"></div>
        <header className="popup-header-premium">
          <div className="popup-icon-premium" aria-hidden="true">
            <i className={`fas ${isUnpaid ? 'fa-triangle-exclamation' : 'fa-calendar-check'}`}></i>
          </div>
          <div className="popup-heading-copy">
            <p className="popup-eyebrow">{isUnpaid ? 'Immediate attention' : 'Service update'}</p>
            <h2 className="popup-title-premium" id="maintenance-popup-title">{title}</h2>
          </div>
          {closable && (
            <button
              className="popup-close-premium"
              onClick={closePopup}
              aria-label="Close maintenance notice"
              title="Close notice"
            >
              <i className="fas fa-xmark" aria-hidden="true"></i>
            </button>
          )}
        </header>

        <main className="popup-content-premium">
          <div className="message-section-premium">
            <span className="message-icon" aria-hidden="true">
              <i className={`fas ${isUnpaid ? 'fa-circle-exclamation' : 'fa-circle-info'}`}></i>
            </span>
            <p className="popup-message-premium" id="maintenance-popup-message">
              {popupMessage}
            </p>
          </div>

          {(Number.isFinite(amountDue) || nextBillingDate) && (
            <div className="billing-info-premium">
              {Number.isFinite(amountDue) && (
                <div className="billing-item">
                  <span className="billing-icon" aria-hidden="true"><i className="fas fa-indian-rupee-sign"></i></span>
                  <div>
                    <span className="billing-label">Amount due</span>
                    <span className="billing-value">
                      {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amountDue)}
                    </span>
                  </div>
                </div>
              )}
              {nextBillingDate && !Number.isNaN(nextBillingDate.getTime()) && (
                <div className="billing-item">
                  <span className="billing-icon" aria-hidden="true"><i className="fas fa-calendar-days"></i></span>
                  <div>
                    <span className="billing-label">Next billing date</span>
                    <span className="billing-value">
                      {nextBillingDate.toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      })}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className={`status-badge-premium status-${statusType}`}>
            <span className={`status-dot status-${statusType}`} aria-hidden="true"></span>
            <span className="status-label">Service status</span>
            <strong className="status-value">{statusType}</strong>
          </div>

          {!closable && (
            <p className="popup-lock-note">
              <i className="fas fa-lock" aria-hidden="true"></i>
              This notice will remain until the issue is resolved.
            </p>
          )}
        </main>

        <footer className="popup-footer-premium">
          <a
            className="popup-button-primary-premium"
            href="https://wa.me/9322305058"
            target="_blank"
            rel="noopener noreferrer"
          >
            <i className="fab fa-whatsapp" aria-hidden="true"></i>
            <span>Contact administrator</span>
            <i className="fas fa-arrow-up-right-from-square popup-link-icon" aria-hidden="true"></i>
          </a>
          {closable && (
            <button className="popup-button-secondary-premium" onClick={closePopup}>
              <i className="fas fa-check" aria-hidden="true"></i>
              <span>I understand</span>
            </button>
          )}
        </footer>

        <div className="popup-info-text-premium">
          <i className="fas fa-shield-halved" aria-hidden="true"></i>
          <p>Need help? Contact the ZooMuseum team for assistance.</p>
        </div>
      </section>
    </div>
  );
};

export default MaintenancePopup;
