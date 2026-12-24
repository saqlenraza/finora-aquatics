"use client";

/* My Tank Profile (PRD B): saved locally, personalizes compatibility advice. */

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  useAccountPhone, PhoneLogin, AccountShell,
} from "@/components/AccountPortal";
import { TANK_KEY } from "@/lib/utils";

interface TankProfile {
  sizeL: number;
  type: "Planted" | "Coldwater" | "Tropical community";
  fish: string;
}

export default function TankProfilePage() {
  const { phone, save, loaded } = useAccountPhone();
  const [tank, setTank] = useState<TankProfile>({ sizeL: 40, type: "Tropical community", fish: "" });
  const [savedAt, setSavedAt] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(TANK_KEY);
      if (raw) { setTank(JSON.parse(raw)); setSavedAt("saved"); }
    } catch { /* ignore */ }
  }, []);

  const saveTank = () => {
    localStorage.setItem(TANK_KEY, JSON.stringify(tank));
    setSavedAt(new Date().toLocaleString("en-IN"));
  };

  const advice =
    tank.sizeL < 25 ? "Under 25 L is tight for guppies — consider upgrading before adding a pair."
    : tank.sizeL < 60 ? "Great for a pair or breeding trio of Big Ear guppies with a shrimp clean-up crew."
    : "Perfect for a full school of 6 plus fry — your tank is Finora-graded ✅";

  return (
    <div className="page wrap">
      <div className="page-head">
        <div className="eyebrow"><span className="dot" />Personalization</div>
        <h1>My <em>tank profile.</em></h1>
      </div>

      {!loaded ? null : phone.length !== 10 ? (
        <PhoneLogin onLogin={save} />
      ) : (
        <AccountShell phone={phone} onLogout={() => save("")}>
          <div className="panel">
            <h3>Tell us about your aquarium</h3>
            <p className="note" style={{ marginBottom: 16 }}>
              We use this to grade fish for your setup and warn you at checkout before a
              mismatched combination ever ships.
            </p>

            <div className="form-grid">
              <div className="field">
                <label>Tank size (litres)</label>
                <input
                  type="number" min={5}
                  value={tank.sizeL}
                  onChange={(e) => setTank({ ...tank, sizeL: Number(e.target.value) })}
                />
              </div>
              <div className="field">
                <label>Tank type</label>
                <select
                  value={tank.type}
                  onChange={(e) => setTank({ ...tank, type: e.target.value as TankProfile["type"] })}
                >
                  <option>Planted</option>
                  <option>Coldwater</option>
                  <option>Tropical community</option>
                </select>
              </div>
              <div className="field wide">
                <label>Current tankmates (optional)</label>
                <input
                  placeholder="e.g. 6 neon tetras, 3 corydoras"
                  value={tank.fish}
                  onChange={(e) => setTank({ ...tank, fish: e.target.value })}
                />
              </div>
            </div>

            <div className="compat-box ok">💡 Finora grade for your tank: {advice}</div>

            <button className="btn small dark" onClick={saveTank}>Save tank profile</button>
            {savedAt && <small className="note" style={{ marginLeft: 12 }}>Saved ✓ {savedAt}</small>}
          </div>

          <div className="panel">
            <h3>Smart suggestions for your tank</h3>
            <p className="note">
              Based on a {tank.sizeL} L {tank.type.toLowerCase()} tank, we&apos;d start you with:
            </p>
            <ul className="content-page">
              <li>1 × Red Mosaic Big Ear <b>pair</b> — colours without overcrowding</li>
              <li>Planted tanks: add hornwort &amp; java moss for free fry cover</li>
              <li>Keep stocks under 1 adult fish per 4 L for pristine water</li>
            </ul>
            <Link className="btn small" href="/shop">Match fish now <span>↗</span></Link>
          </div>
        </AccountShell>
      )}
    </div>
  );
}
