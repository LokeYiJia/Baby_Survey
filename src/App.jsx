import React, { useRef, useState } from "react";

const AGE_BANDS = ["Below 25", "25–30", "31–35", "36–40", "Above 40"];
const STAGES = ["Planning for pregnancy", "Currently pregnant", "Postnatal / newborn stage"];
const CHILD_COUNTS = ["0 (First child on the way / planning)", "1", "2", "3 or more"];
const PRENATAL_ITEMS = [
  "Pregnancy complications coverage", "Baby medical card planning",
  "Critical illness protection for parents", "Income protection for parents",
  "Emergency cesarean section for early delivery",
];
const CONCERNS = [
  "Pregnancy complications", "Baby hospitalization expenses",
  "Congenital illnesses / conditions", "NICU / premature baby expenses",
  "Loss of income after childbirth", "Rising medical inflation",
  "Child future education fund", "Family financial security",
];
const COVERAGE_ITEMS = [
  "Medical card", "Life insurance", "Critical illness plan",
  "Investment / savings plan", "Baby insurance plan",
];
const SATISFACTION = ["Very satisfied", "Satisfied", "Neutral", "Dissatisfied", "Very dissatisfied"];
const STAGE_IMAGES = {
  "Planning for pregnancy": "/stage-planning.png",
  "Currently pregnant": "/stage-pregnant.png",
  "Postnatal / newborn stage": "/stage-newborn.png",
};

const blankAnswers = (items) => Object.fromEntries(items.map((item) => [item, ""]));
const initialForm = {
  fullName: "", contactNumber: "", icLast4: "", ageBand: "", occupation: "",
  currentStage: "", pregnancyWeek: "", expectedDueDate: "", babyAge: "",
  numberOfChildren: "", prenatalPreparedness: blankAnswers(PRENATAL_ITEMS),
  mainConcerns: [], existingCoverage: blankAnswers(COVERAGE_ITEMS),
  currentInsurer: "", agentSatisfaction: "", consent: false,
};
const initialAgent = {
  agentName: "", agentId: "", agentEmail: "", roadshowLocation: "", gmName: "",
  presentationDone: "No", potentialFollowUp: "No", onTheSpotCloseCase: "No", anp: "",
  gaveOutGifts: "No", giftDetails: "", remarks: "",
};

function PictureSpace({ label }) {
  return <div className="picture-space" aria-label={`${label} picture placeholder`}><span>Picture space</span></div>;
}

function Card({ number, title, tone, children, picture }) {
  return (
    <section className={`card ${tone} section-${number}`}>
      <h2>
        {number === "1" && (
          <span className="section-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="8" r="4" />
              <path d="M4.5 21a7.5 7.5 0 0 1 15 0Z" />
            </svg>
          </span>
        )}
        {number === "2" && (
          <span className="section-icon baby-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M12.3 4.7c1.6-.9 2-2.3 1.2-3.2-.8-.8-2.2-.3-2.8.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M5.2 10.2a7 7 0 0 1 13.6 0 2.5 2.5 0 0 1-.2 5A7 7 0 0 1 5.4 15a2.5 2.5 0 0 1-.2-4.8Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="9.2" cy="12.3" r="1" />
              <circle cx="14.8" cy="12.3" r="1" />
              <path d="M9.6 15.6c1.5 1.5 3.3 1.5 4.8 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </span>
        )}
        {number === "3" && (
          <span className="section-icon couple-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <circle cx="7.5" cy="5.5" r="2.5" />
              <circle cx="16.5" cy="5.5" r="2.5" />
              <path d="M3.5 20v-8.2c0-1.8 1.5-3.3 3.3-3.3h1.4c1.8 0 3.3 1.5 3.3 3.3V20H9v-5.5H6V20Z" />
              <path d="m12.3 13.5 2.4-3.6a2.7 2.7 0 0 1 2.2-1.2h.3a2.7 2.7 0 0 1 2.4 1.5l2.1 4.3h-2.2V20H17v-5.5h-1.7l1.1-2.4-2.2 3.3Z" />
            </svg>
          </span>
        )}
        {number === "4" && (
          <span className="section-icon protection-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M12 2.5 20 6v5.5c0 5.1-3.4 8.5-8 10-4.6-1.5-8-4.9-8-10V6Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
              <path d="m8.2 11.8 2.4 2.4 5.3-5.3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        )}
        {number === "5" && (
          <span className="section-icon concerns-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M3 11.2c0-4.2 3.8-7.5 8.8-7.5s8.8 3.3 8.8 7.5-3.8 7.5-8.8 7.5c-1.1 0-2.2-.2-3.2-.5L4.2 21l1.2-4.2A7.2 7.2 0 0 1 3 11.2Z" />
              <circle cx="8.3" cy="11.2" r="1.15" fill="var(--tone)" />
              <circle cx="11.8" cy="11.2" r="1.15" fill="var(--tone)" />
              <circle cx="15.3" cy="11.2" r="1.15" fill="var(--tone)" />
            </svg>
          </span>
        )}
        {number === "6" && (
          <span className="section-icon coverage-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M8 5H5.5A1.5 1.5 0 0 0 4 6.5v14h16v-14A1.5 1.5 0 0 0 18.5 5H16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
              <path d="M9 3h6l1 4H8Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
              <path d="M12 9.5 16 11v2.6c0 2.6-1.7 4.4-4 5.2-2.3-.8-4-2.6-4-5.2V11Z" />
              <path d="m10 13.8 1.3 1.3 2.8-2.8" fill="none" stroke="var(--tone)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        )}
        {number === "7" && (
          <span className="section-icon policy-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M5 2.5h10l4 4v15H5Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
              <path d="M15 2.5v4h4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
              <path d="M9 8.5 12 7l3 1.5v2.1c0 2.1-1.3 3.4-3 4.1-1.7-.7-3-2-3-4.1Z" />
              <path d="m10.7 10.5.9.9 1.8-1.8" fill="none" stroke="var(--tone)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M8 17h8M8 19.5h6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </span>
        )}
        {number === "8" && (
          <span className="section-icon satisfaction-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <circle cx="10" cy="7" r="3.2" />
              <path d="M3.5 19.5v-3c0-3.2 2.6-5.7 5.7-5.7h1.6c2 0 3.7 1 4.7 2.4a5 5 0 0 0-1 6.3Z" />
              <circle cx="17.5" cy="16.5" r="5" fill="white" />
              <path d="M15.5 16.3c.5-.5 1-.5 1.4 0M18.2 16.3c.5-.5 1-.5 1.4 0M15.8 18c1 1 2.4 1 3.4 0" fill="none" stroke="var(--tone)" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
          </span>
        )}
        <b>{number}.</b> {title}
      </h2>
      <div className={picture ? "card-with-picture" : ""}>
        <div>{children}</div>
        {picture && (number === "5"
          ? <div className="card-picture"><img src="/main-concerns-bear.png" alt="Teddy bear" /></div>
          : <PictureSpace label={title} />)}
      </div>
    </section>
  );
}

function RadioGroup({ label, name, options, value, onChange, required = true, vertical = false }) {
  return (
    <fieldset><legend>{label}{required && " *"}</legend><div className={`choice-list${vertical ? " vertical" : ""}`}>
      {options.map((option) => <label className="choice" key={option}>
        <input type="radio" name={name} value={option} checked={value === option} onChange={onChange} required={required} />
        <span>{option}</span>
      </label>)}
    </div></fieldset>
  );
}

function StageSelector({ value, onChange }) {
  return <fieldset className="stage-selector"><legend>Current Stage (Please tick)</legend><div className="stage-options">
    {STAGES.map((option) => <label className="stage-option" key={option}>
      <img src={STAGE_IMAGES[option]} alt="" aria-hidden="true" />
      <span className="stage-choice"><input className="square-radio" type="radio" name="currentStage" value={option} checked={value === option} onChange={onChange} /><span>{option}</span></span>
    </label>)}
  </div></fieldset>;
}

function SatisfactionSelector({ value, onChange }) {
  return <fieldset className="satisfaction-selector"><legend>Are you satisfied with the service by your previous insurance agent?</legend>
    <div className="satisfaction-options">{SATISFACTION.map((option) => <label key={option}>
      {option === "Very dissatisfied" && <span className="satisfaction-emoji very-dissatisfied" aria-hidden="true" />}
      {option === "Dissatisfied" && <img className="rating-emoji" src="/rating-dissatisfied.png" alt="" aria-hidden="true" />}
      {option === "Neutral" && <span className="satisfaction-emoji neutral" aria-hidden="true" />}
      {option === "Satisfied" && <span className="satisfaction-emoji satisfied" aria-hidden="true" />}
      {option === "Very satisfied" && <span className="satisfaction-emoji very-satisfied" aria-hidden="true" />}
      <span>{option}</span><input className="square-radio" type="radio" name="agentSatisfaction" value={option} checked={value === option} onChange={onChange} />
    </label>)}</div>
  </fieldset>;
}

function YesNoGrid({ items, name, values, onChange, required = false }) {
  return <div className="matrix"><div className="matrix-head"><span>Have you prepared any of the following?</span><span>Yes</span><span>No</span></div>
    {items.map((item) => <div className="matrix-row" key={item}><span>{item}</span>{["Yes", "No"].map((answer) =>
      <label key={answer}><input type="radio" name={`${name}-${item}`} value={answer} checked={values[item] === answer} onChange={() => onChange(name, item, answer)} required={required} /><span className="sr-only">{answer}</span></label>
    )}</div>)}
  </div>;
}

export default function App() {
  const [form, setForm] = useState(initialForm);
  const [agent, setAgent] = useState(initialAgent);
  const [agentDialogOpen, setAgentDialogOpen] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const update = ({ target: { name, value, type, checked } }) => {
    let next = type === "checkbox" ? checked : value;
    if (name === "icLast4") next = value.replace(/\D/g, "").slice(0, 4);
    setForm((current) => ({ ...current, [name]: next }));
  };
  const updateAgentId = ({ target: { value } }) => setAgent((current) => ({
    ...current,
    agentId: value.replace(/\D/g, "").slice(0, 7),
  }));
  const updateConcerns = ({ target: { value, checked } }) => setForm((current) => ({
    ...current, mainConcerns: checked ? [...current.mainConcerns, value] : current.mainConcerns.filter((item) => item !== value),
  }));
  const updateMatrix = (name, item, answer) => setForm((current) => ({
    ...current, [name]: { ...current[name], [item]: answer },
  }));

  const requestAgentDetails = (event) => {
    event.preventDefault();
    setStatus({ type: "", message: "" });
    setAgentDialogOpen(true);
  };

  const submit = async (event) => {
    event.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true; setSubmitting(true); setStatus({ type: "loading", message: "Submitting your survey…" });
    try {
      const response = await fetch("/api/submit-lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, ...agent }) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.success !== true) throw new Error(result.error || "Unable to submit. Please try again.");
      setForm(initialForm); setAgent(initialAgent); setAgentDialogOpen(false); setStatus({ type: "success", message: "Thank you — your survey was submitted successfully." });
    } catch (error) { setStatus({ type: "error", message: error.message }); }
    finally { submittingRef.current = false; setSubmitting(false); }
  };

  return <><main className="page-shell"><form className="survey" onSubmit={requestAgentDetails}>
    <header className="hero">
      <div><h1><em>Prenatal</em> &amp; Postnatal<br />Protection Check</h1><p>Helping you protect what matters most,<br />from today and for tomorrow. ♡</p></div>
      <div className="hero-family"><img src="/family-hero.png" alt="Parents holding their baby" /></div>
    </header>
    <div className="form-grid">
      <Card number="1" title="Parent Information" tone="red">
        <label className="field"><span>Full Name *</span><input name="fullName" value={form.fullName} onChange={update} maxLength="100" required /></label>
        <label className="field"><span>Contact Number *</span><input name="contactNumber" value={form.contactNumber} onChange={update} inputMode="tel" maxLength="25" required /></label>
        <label className="field"><span>Last 4 Digits of IC Number *</span><input name="icLast4" value={form.icLast4} onChange={update} inputMode="numeric" pattern="[0-9]{4}" minLength="4" maxLength="4" title="Enter exactly 4 numbers" required /></label>
        <RadioGroup label="Age" name="ageBand" options={AGE_BANDS} value={form.ageBand} onChange={update} />
        <label className="field"><span>Occupation</span><input name="occupation" value={form.occupation} onChange={update} maxLength="100" /></label>
      </Card>
      <Card number="2" title="Pregnancy / Baby Information" tone="coral">
        <StageSelector value={form.currentStage} onChange={update} />
        <div className="stage-details">
          <div className="conditional"><h3>If Pregnant</h3><label className="field"><span>Current Week of Pregnancy</span><input type="number" name="pregnancyWeek" min="1" max="45" value={form.pregnancyWeek} onChange={update} /></label><label className="field"><span>Expected Due Date</span><input type="date" name="expectedDueDate" value={form.expectedDueDate} onChange={update} /></label></div>
          <div className="conditional"><h3>If Baby is Born</h3><label className="field"><span>Baby’s Age</span><input name="babyAge" value={form.babyAge} onChange={update} maxLength="50" /></label></div>
        </div>
      </Card>
      <Card number="3" title="Number of Children" tone="blue"><RadioGroup label="How many children do you have? (Including current pregnancy)" name="numberOfChildren" options={CHILD_COUNTS} value={form.numberOfChildren} onChange={update} vertical required={false} /></Card>
      <Card number="4" title="Prenatal Protection Check" tone="green"><YesNoGrid items={PRENATAL_ITEMS} name="prenatalPreparedness" values={form.prenatalPreparedness} onChange={updateMatrix} /></Card>
      <Card number="5" title="Main Concerns" tone="gold" picture><fieldset><legend>What are your biggest concerns currently? (You may tick more than one)</legend><div className="stacked">{CONCERNS.map((item) => <label className="choice" key={item}><input type="checkbox" value={item} checked={form.mainConcerns.includes(item)} onChange={updateConcerns} /><span>{item}</span></label>)}</div></fieldset></Card>
      <Card number="6" title="Existing Insurance Coverage" tone="purple"><YesNoGrid items={COVERAGE_ITEMS} name="existingCoverage" values={form.existingCoverage} onChange={updateMatrix} /></Card>
      <Card number="7" title="Your Current Policy" tone="teal"><label className="field"><span>Your current policy is under which insurance company?</span><input name="currentInsurer" value={form.currentInsurer} onChange={update} maxLength="100" /></label></Card>
      <Card number="8" title="Previous Insurance Agent Satisfaction" tone="pink"><SatisfactionSelector value={form.agentSatisfaction} onChange={update} /></Card>
    </div>
    <section className="consent-panel"><label className="choice"><input type="checkbox" name="consent" checked={form.consent} onChange={update} required /><span>I consent to the collection and use of my information for follow-up and advisory purposes. *</span></label></section>
    <footer><h2>♥ Thank you for your time! ♥</h2><p>We look forward to helping you and your family with the right protection.</p><button disabled={submitting}>{submitting ? "Submitting…" : "Submit Survey"}</button>{status.message && <p className={`status ${status.type}`} role="status">{status.message}</p>}</footer>
  </form></main>
  {agentDialogOpen && <div className="modal-backdrop"><section className="agent-modal" role="dialog" aria-modal="true" aria-labelledby="agent-modal-title">
    <h2 id="agent-modal-title">Complete Submission</h2>
    <p>Please complete the agent and follow-up details before submitting the survey.</p>
    <form onSubmit={submit}>
      <label className="field"><span>Agent Name</span><input value={agent.agentName} onChange={({ target }) => setAgent((current) => ({ ...current, agentName: target.value }))} maxLength="100" autoFocus /></label>
      <label className="field"><span>Agent ID *</span><input value={agent.agentId} onChange={updateAgentId} inputMode="numeric" pattern="[0-9]{5,7}" minLength="5" maxLength="7" title="Enter 5 to 7 numbers" required /></label>
      <label className="field"><span>Agent Email *</span><input type="email" value={agent.agentEmail} onChange={({ target }) => setAgent((current) => ({ ...current, agentEmail: target.value }))} maxLength="150" required /></label>
      <label className="field"><span>Roadshow Location *</span><select value={agent.roadshowLocation} onChange={({ target }) => setAgent((current) => ({ ...current, roadshowLocation: target.value }))} required><option value="">Select roadshow location</option><option value="Smart Kiddies">Smart Kiddies</option><option value="TCE baby">TCE baby</option></select></label>
      <label className="field"><span>GM Name</span><input value={agent.gmName} onChange={({ target }) => setAgent((current) => ({ ...current, gmName: target.value }))} maxLength="100" /></label>
      <h3 className="modal-section-title">Follow-up Outcome</h3>
      <RadioGroup label="Presentation Done" name="presentationDone" options={["Yes", "No"]} value={agent.presentationDone} onChange={({ target }) => setAgent((current) => ({ ...current, presentationDone: target.value }))} required={false} />
      <RadioGroup label="Potential Follow Up" name="potentialFollowUp" options={["Yes", "No"]} value={agent.potentialFollowUp} onChange={({ target }) => setAgent((current) => ({ ...current, potentialFollowUp: target.value }))} required={false} />
      <RadioGroup label="On the Spot Close Case" name="onTheSpotCloseCase" options={["Yes", "No"]} value={agent.onTheSpotCloseCase} onChange={({ target }) => setAgent((current) => ({ ...current, onTheSpotCloseCase: target.value, anp: target.value === "Yes" ? current.anp : "" }))} required={false} />
      {agent.onTheSpotCloseCase === "Yes" && <label className="field"><span>ANP (Annual Premium) *</span><input value={agent.anp} onChange={({ target }) => setAgent((current) => ({ ...current, anp: target.value }))} maxLength="50" placeholder="Enter annual premium" required /></label>}
      <RadioGroup label="Gave out Gifts?" name="gaveOutGifts" options={["Yes", "No"]} value={agent.gaveOutGifts} onChange={({ target }) => setAgent((current) => ({ ...current, gaveOutGifts: target.value, giftDetails: target.value === "Yes" ? current.giftDetails : "" }))} required={false} />
      {agent.gaveOutGifts === "Yes" && <label className="field"><span>Gift Details</span><input value={agent.giftDetails} onChange={({ target }) => setAgent((current) => ({ ...current, giftDetails: target.value }))} maxLength="150" placeholder="Enter the gift given (optional)" /></label>}
      <label className="field"><span>Remarks</span><textarea value={agent.remarks} onChange={({ target }) => setAgent((current) => ({ ...current, remarks: target.value }))} maxLength="500" rows="3" placeholder="Add any relevant remarks" /></label>
      {status.message && <p className={`status ${status.type}`} role={status.type === "error" ? "alert" : "status"}>{status.message}</p>}
      <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setAgentDialogOpen(false)} disabled={submitting}>Back</button><button type="submit" disabled={submitting}>{submitting ? "Submitting…" : "Confirm & Submit"}</button></div>
    </form>
  </section></div>}
  </>;
}
