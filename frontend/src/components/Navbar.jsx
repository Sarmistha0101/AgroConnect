
import NotificationBell from './NotificationBell';

function Navbar() {
    return (
        <nav className="agro-navbar">

            <div className="navbar-brand">
                <h2>🌱 AgroConnect</h2>
                <p>Connecting Farmers and Buyers</p>
            </div>

            <div className="navbar-actions">
                <NotificationBell />
            </div>

        </nav>
    );
}

export default Navbar;
