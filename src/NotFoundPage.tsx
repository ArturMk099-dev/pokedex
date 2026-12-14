import { Link } from "react-router-dom";
import "./css/NotFoundPage.css";

function NotFoundPage(){
    return(
        <main className="not-found-page">
           <h1>404 — Page not found</h1>
           <p>The page you're looking for doesn't exist.</p>
           <Link to="/">Back to Pokédex</Link>
        </main>
    );
}

export default NotFoundPage;