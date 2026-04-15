import React from 'react';
import Navbar from './Navbar';
import Footer from './Footer';

const PageContainer = ({
  title,
  subtitle,
  actions,
  children,
  fluid = false,
}) => {
  return (
    <div className="page-layout">
      <Navbar />

      <main className="page-main">
        <section className={`page-container ${fluid ? 'page-container--fluid' : ''}`}>
          {(title || subtitle || actions) && (
            <div className="page-header">
              <div>
                {title ? <h1 className="page-title">{title}</h1> : null}
                {subtitle ? <p className="page-subtitle">{subtitle}</p> : null}
              </div>
              {actions ? <div className="page-actions">{actions}</div> : null}
            </div>
          )}

          <div className="page-content">{children}</div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default PageContainer;
