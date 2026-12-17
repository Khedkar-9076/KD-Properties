import "./About.css";
import { useLanguage } from "../context/LangContext";
const About = () => {
  const { t } = useLanguage();
  return <main className="about-page">
    <section className="about-banner"><span>{t("getToKnowUs")}</span><h1>{t("about")}</h1><p>{t("welcomeText")}</p></section>
    <section className="about-content"><div className="about-image"><div className="about-image-box"><span>🏡</span><h3>KD PROPERTIES</h3><p>{t("trustedPropertyPartner")}</p></div></div>
      <div className="about-text"><span>{t("whoWeAre")}</span><h2>{t("welcome")}</h2><p>{t("aboutParagraphOne")}</p><p>{t("aboutParagraphTwo")}</p><p>{t("aboutParagraphThree")}</p></div>
    </section>
    <section className="about-services"><div className="section-heading"><span>{t("whatWeOffer")}</span><h2>{t("ourServices")}</h2><p>{t("findRightSpace")}</p></div><div className="about-service-grid">{[["🏠","rooms","roomDescription"],["🌳","plots","plotDescription"],["🏡","houses","houseDescription"],["🏬","shops","shopDescription"]].map(([icon,title,desc]) => <div className="about-service-card" key={title}><span>{icon}</span><h3>{t(title)}</h3><p>{t(desc)}</p></div>)}</div></section>
    <section className="why-choose-us"><span>{t("ourCommitment")}</span><h2>{t("whyChooseKD")}</h2><div className="why-grid"><div><span>📍</span><h3>{t("localKnowledge")}</h3><p>{t("localKnowledgeText")}</p></div><div><span>🤝</span><h3>{t("customerSupport")}</h3><p>{t("customerSupportText")}</p></div><div><span>🏘️</span><h3>{t("multipleOptions")}</h3><p>{t("multipleOptionsText")}</p></div></div></section>
  </main>;
};
export default About;
