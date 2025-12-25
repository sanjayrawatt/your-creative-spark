import { Helmet } from 'react-helmet-async';
import { Dashboard } from '@/components/dashboard/Dashboard';

const Index = () => {
  return (
    <>
      <Helmet>
        <title>FinBoard - Customizable Finance Dashboard</title>
        <meta 
          name="description" 
          content="Build your custom real-time finance monitoring dashboard. Connect to financial APIs, create customizable widgets, and track stocks, crypto, and more." 
        />
      </Helmet>
      <Dashboard />
    </>
  );
};

export default Index;
