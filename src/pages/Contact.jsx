import "./Contact.css";
import { useLanguage } from "../context/LangContext";
import { useState } from "react";
const Contact = () => {
  const { t } = useLanguage(); const [submitted, setSubmitted] = useState(false);
  const handleSubmit = e => { e.preventDefault(); setSubmitted(true); e.target.reset(); };
  return <main className="contact-page">
    <section className="contact-banner"><span>{t("weAreHereToHelp")}</span><h1>{t("contact")}</h1><p>{t("contactBannerText")}</p></section>
    <section className="contact-container"><div className="contact-info"><span>{t("getInTouch")}</span><h2>{t("talkAboutPropertyNeeds")}</h2><p>{t("contactIntro")}</p>
      <div className="contact-info-card"><span>📍</span><div><h3>{t("ourLocation")}</h3><p>{t("shrigondaIndia")}</p></div></div>
      <div className="contact-info-card"><span>📞</span><div><h3>{t("phone")}</h3><p>{t("contactNumberComingSoon")}</p></div></div>
      <div className="contact-info-card"><span>✉️</span><div><h3>{t("email")}</h3><p>{t("emailComingSoon")}</p></div></div>
    </div>
    <div className="contact-form-box"><h2>{t("sendUsMessage")}</h2><p>{t("contactFormIntro")}</p>{submitted && <div className="success-message">{t("contactDemoMessage")}</div>}
      <form onSubmit={handleSubmit}><label>{t("name")}</label><input type="text" placeholder={t("enterYourName")} required /><label>{t("phone")}</label><input type="tel" placeholder={t("enterMobileNumber")} pattern="[0-9]{10}" title={t("validMobileTitle")} required /><label>{t("email")}</label><input type="email" placeholder={t("enterEmail")} /><label>{t("message")}</label><textarea rows="5" placeholder={t("writeMessage")} required /><button type="submit">{t("submit")}</button></form>
    </div></section>
    <section className="contact-map-section"><h2>{t("findUsInShrigonda")}</h2><iframe title="KD Properties Location" src="https://www.google.com/maps?q=Shrigonda,Maharashtra&output=embed" width="100%" height="350" style={{ border: 0 }} loading="lazy" referrerPolicy="no-referrer-when-downgrade" /></section>
  </main>;
};
export default Contact;
