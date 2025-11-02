import styles from './style.module.css';
import clients from '../../../assets/clients.json';
import Carousel from './carousel';
const OurClients = () => {
  return (
    <div className={styles.ourServices} id="services">
      <div className={styles.heading}>
        <div
          style={{
            alignItems: 'center',
          }}
        >
          <h1>Our Clients</h1>
        </div>
      </div>
      <Carousel
        clients={clients}
        visibleCards={{ mobile: 1, tablet: 1, pc: 4 }}
      />
    </div>
  );
};

export default OurClients;
