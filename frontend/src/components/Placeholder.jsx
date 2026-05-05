import React from 'react';

const Placeholder = ({ title }) => (
  <div className="glass" style={{ padding: '2rem', borderRadius: '15px' }}>
    <h2>{title}</h2>
    <p style={{ color: 'var(--text-dim)', marginTop: '1rem' }}>
      This module is under development or contains historical data.
    </p>
  </div>
);

export default Placeholder;
