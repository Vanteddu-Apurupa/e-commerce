import { useEffect, useState } from 'react';
import './buyerstyle.css';


function BuyerHome() {
  const [buyerData, setBuyerData] = useState({});

  useEffect(() => {
    const storedData = localStorage.getItem('uname');
    if (storedData) {
      try {
        const parsed = JSON.parse(storedData);
        setBuyerData(parsed);
      } catch (e) {
        // If it's not valid JSON, assume it's just a name
        setBuyerData({ fullname: storedData });
        console.warn("Stored data was not JSON, used as plain string.");
      }
    }
  }, []);

  return (
    <div>
      <h1>Welcome to Buyer Home</h1>
      <p>Browse products and make purchases easily.</p>
      {
        buyerData?.fullname && (
          <div>
            <h4>Welcome {buyerData.fullname}</h4>
          </div>
        )
      }
    </div>
  );
}

export default BuyerHome;
