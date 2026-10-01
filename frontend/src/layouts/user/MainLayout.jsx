import React from 'react';
import Header from '../../components/user/Header';
import Footer from '../../components/user/Footer';
import '../../styles/user/MainLayout.css';

const MainLayout = ({ children }) => {
  return (
    <div className="master-page-container">
      <Header />
      <main className="main-content-area">{children}</main>
      <Footer />
    </div>
  );
};

export default MainLayout;