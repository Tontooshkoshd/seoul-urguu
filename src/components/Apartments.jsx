// Apartments.jsx (холбогдох хэсгийг л шинэчил)
import React from "react";
import { Link } from "react-router-dom";
import { APARTMENTS2, APARTMENTS3 } from "./Const.jsx";

// Apartments.jsx - Grid компонентыг солино
function Grid({ data }) {

    const cols = Math.min(4, data.length || 1);

    return (
        <div
            className="unit-grid"
            style={{ ['--cols']: cols }} // CSS variable → grid баганын тоо
        >
            {data.map((apt) => (
                <Link key={apt.id} to={`/apartments/${apt.id}`} className="unit-card">
                    <img src={apt.img} alt={apt.name} className="unit-image" loading="lazy" decoding="async" />
                    <div className="unit-body">
                        <h3 className="unit-name">{apt.name}</h3>
                        <p className="unit-size">{apt.size}</p>
                        <ul className="unit-list">
                            {apt.details.map((d, j) => <li key={j}>{d}</li>)}
                        </ul>
                    </div>
                </Link>
            ))}
        </div>
    );
}



export default function Apartments() {
    return (
        <section id="apartments" className="unit-section">
            <div className="unit-container">
                <h2 className="unit-title">Орон сууцны загварууд</h2>

                <h3 className="unit-title1">2 өрөө</h3>
                <Grid data={APARTMENTS2} />

                <div className="unit-gap" />

                <h3 className="unit-title1">3 өрөө</h3>
                <Grid data={APARTMENTS3} />
            </div>
        </section>
    );
}
