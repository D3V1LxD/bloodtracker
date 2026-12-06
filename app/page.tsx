import {
  computeDonorMetrics,
  formatIsoDate,
  loadBloodDonationData,
} from "@/lib/donor";
import { ContactPanel } from "./components/ContactPanel";
import { PrintButton } from "./components/PrintButton";

export default function BloodDonorPage() {
  const data = loadBloodDonationData();
  const metrics = computeDonorMetrics(data);
  const { donor, eligibility, contact } = data;

  return (
    <div className="page-shell">
      <header className="top-bar">
        <div className="identity-block">
          <h1 className="donor-name">{donor.fullName}</h1>
          <p className="donor-subtitle">
            Personal blood donor record, {donor.city}, {donor.country}
          </p>
        </div>

        <div className="top-actions no-print">
          <PrintButton />
          <a href={`tel:${contact.phoneHref}`} className="btn btn-primary">
            Call for blood
          </a>
        </div>
      </header>

      <main>
        <section className="specimen-hero" aria-label="Donor blood group and schedule">
          <div className="specimen-seal">
            <span className="specimen-caption">Blood group</span>
            <div className="specimen-type">{donor.bloodGroup}</div>
            <div className="specimen-rh">
              Rh {donor.rhFactor}
              {donor.donorRegistryId ? (
                <>
                  <br />
                  <span className="tabular">{donor.donorRegistryId}</span>
                </>
              ) : null}
            </div>
          </div>

          <div className="hero-summary">
            <div className="next-date-block">
              <div className="status-row">
                <span
                  className={`status-pill ${
                    metrics.isEligibleNow ? "status-pill--ready" : ""
                  }`}
                >
                  <span className="status-dot" aria-hidden="true" />
                  {metrics.isEligibleNow
                    ? "Eligible to donate today"
                    : `${metrics.daysUntilNext} days until next donation`}
                </span>
                <span className="registry-note tabular">
                  {eligibility.intervalDays}-day recovery interval
                </span>
              </div>

              <h2 className="next-date-heading tabular">
                {metrics.isEligibleNow
                  ? "Ready for donation"
                  : `Next blood donation: ${metrics.nextDonationFormatted}`}
              </h2>

              <p className="next-date-sub">
                {metrics.lastDonationDateIso
                  ? `Last donated on ${metrics.lastDonationFormatted}. `
                  : "No previous donations recorded yet. "}
                {metrics.isEligibleNow
                  ? `Standard ${eligibility.intervalDays}-day recovery window is complete.`
                  : `Standard ${eligibility.intervalDays}-day whole-blood recovery completes on ${metrics.nextDonationFormatted}.`}
              </p>

              <div className="recovery-meter" aria-label="Donation recovery progress">
                <div
                  className="recovery-track"
                  role="progressbar"
                  aria-valuenow={metrics.recoveryPercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className={`recovery-fill ${
                      metrics.isEligibleNow ? "recovery-fill--ready" : ""
                    }`}
                    style={{ width: `${metrics.recoveryPercent}%` }}
                  />
                </div>
                <div className="recovery-labels tabular">
                  <span>
                    {metrics.daysSinceLast !== null
                      ? `${metrics.daysSinceLast} days elapsed`
                      : "Recovery complete"}
                  </span>
                  <span>{metrics.recoveryPercent}% recovered</span>
                </div>
              </div>
            </div>

            <div className="vitals-strip">
              <div className="vital-item">
                <span className="vital-label">Age</span>
                <span className="vital-value tabular">
                  {metrics.ageFormatted}
                </span>
                <span className="vital-detail">Eligible adult donor</span>
              </div>

              <div className="vital-item">
                <span className="vital-label">Body Mass Index (BMI)</span>
                <span className="vital-value tabular">{metrics.bmi}</span>
                <span className="vital-detail">{metrics.bmiCategory}</span>
              </div>

              <div className="vital-item">
                <span className="vital-label">Total donations</span>
                <span className="vital-value tabular">
                  {metrics.totalDonations}
                </span>
                <span className="vital-detail tabular">
                  {(metrics.totalVolumeMl / 1000).toFixed(2)} L donated
                </span>
              </div>
            </div>
          </div>
        </section>

        <div className="dossier-grid">
          <div className="main-column">
            <section aria-labelledby="history-heading">
              <h2 id="history-heading" className="section-heading">
                Donation history
              </h2>
              <p className="section-intro">
                Recorded whole-blood donation history across {donor.city} hospitals
                and blood centers.
              </p>

              <div className="table-wrap">
                <table className="donation-table">
                  <thead>
                    <tr>
                      <th scope="col">Date</th>
                      <th scope="col">Blood bank or hospital</th>
                      <th scope="col">Component</th>
                      <th scope="col" className="col-numeric">
                        Volume
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {metrics.sortedDonations.length === 0 ? (
                      <tr>
                        <td colSpan={4}>No blood donations logged yet.</td>
                      </tr>
                    ) : (
                      metrics.sortedDonations.map((entry) => (
                        <tr key={entry.id}>
                          <td className="tabular cell-primary">
                            {formatIsoDate(entry.date)}
                          </td>
                          <td>
                            <span className="cell-primary">{entry.center}</span>
                            {entry.notes ? (
                              <span className="cell-note">{entry.notes}</span>
                            ) : null}
                          </td>
                          <td>{entry.component}</td>
                          <td className="col-numeric tabular">
                            {entry.volumeMl} mL
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section aria-labelledby="vitals-heading">
              <h2 id="vitals-heading" className="section-heading">
                Donor vitals and compatibility
              </h2>

              <div className="clinical-panel">
                <div className="bmi-scale-block">
                  <div className="bmi-header">
                    <span className="bmi-readout tabular">
                      BMI {metrics.bmi} ({metrics.bmiCategory})
                    </span>
                    <span className="bmi-range-note">
                      Healthy donor reference: 18.5 to 24.9
                    </span>
                  </div>

                  <div className="bmi-track" aria-hidden="true">
                    <div
                      className="bmi-marker"
                      style={{ left: `${metrics.bmiScalePercent}%` }}
                    />
                  </div>

                  <div className="bmi-ticks tabular">
                    <span>15</span>
                    <span>18.5</span>
                    <span>25</span>
                    <span>30</span>
                    <span>35</span>
                  </div>
                </div>

                <dl className="vitals-dl">
                  {donor.hemoglobinGdL ? (
                    <div className="vitals-dl-row">
                      <dt>Last recorded hemoglobin</dt>
                      <dd className="tabular">{donor.hemoglobinGdL} g/dL</dd>
                    </div>
                  ) : null}

                  <div className="vitals-dl-row">
                    <dt>Can donate red cells to</dt>
                    <dd>
                      <div className="compatibility-list">
                        {donor.canDonateTo.map((group) => (
                          <span key={group} className="blood-chip">
                            {group}
                          </span>
                        ))}
                      </div>
                    </dd>
                  </div>

                  <div className="vitals-dl-row">
                    <dt>Can receive red cells from</dt>
                    <dd>
                      <div className="compatibility-list">
                        {donor.canReceiveFrom.map((group) => (
                          <span key={group} className="blood-chip">
                            {group}
                          </span>
                        ))}
                      </div>
                    </dd>
                  </div>
                </dl>

                <p className="screening-note">
                  {eligibility.healthScreeningNote}
                </p>
              </div>
            </section>
          </div>

          <ContactPanel
            donorName={donor.fullName}
            bloodGroup={donor.bloodGroup}
            availabilityNote={donor.availabilityNote}
            contact={contact}
          />
        </div>
      </main>
    </div>
  );
}
