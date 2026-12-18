
import "./Contact.css";
import { useLanguage } from "../context/LangContext";
import { useState } from "react";

const CONTACT_PHONE = "919876543210"; 
// Phone number later add करा. Format: 919876543210

const Contact = () => {
  const { t } = useLanguage();

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    message: ""
  });

  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [statusType, setStatusType] = useState("");

  const whatsappUrl = CONTACT_PHONE
    ? `https://wa.me/${CONTACT_PHONE}?text=${encodeURIComponent(
        "Hello, I need information about a property."
      )}`
    : "";

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSubmitting(true);
    setStatusMessage("");
    setStatusType("");

    try {
      const response = await fetch(
        "https://acceptable-illumination-production-fb25924e.up.railway.app/api/enquiries",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            customer_name: formData.name.trim(),
            phone: formData.phone.trim(),
            email: formData.email.trim() || null,
            property_id: null,
            enquiry_type: "General",
            message: formData.message.trim()
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Submission failed");
      }

      setStatusMessage(t("contactSuccess"));
      setStatusType("success");

      setFormData({
        name: "",
        phone: "",
        email: "",
        message: ""
      });
    } catch (error) {
      console.error("Contact form error:", error);
      setStatusMessage(t("contactError"));
      setStatusType("error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="contact-page">

      <section className="contact-banner">
        <span>{t("weAreHereToHelp")}</span>
        <h1>{t("contact")}</h1>
        <p>{t("contactBannerText")}</p>
      </section>

      <section className="contact-container">

        <div className="contact-info">
          <span>{t("getInTouch")}</span>
          <h2>{t("talkAboutPropertyNeeds")}</h2>
          <p>{t("contactIntro")}</p>

          <div className="contact-info-card">
            <span>📍</span>
            <div>
              <h3>{t("ourLocation")}</h3>
              <p>{t("shrigondaIndia")}</p>
            </div>
          </div>

          <div className="contact-info-card">
            <span>📞</span>
            <div>
              <h3>{t("phone")}</h3>
              <p>
                {CONTACT_PHONE
                  ? CONTACT_PHONE
                  : t("contactNumberComingSoon")}
              </p>
            </div>
          </div>

          <div className="contact-info-card">
            <span>✉️</span>
            <div>
              <h3>{t("email")}</h3>
              <p>{t("emailComingSoon")}</p>
            </div>
          </div>

          <div className="contact-action-buttons">
            {CONTACT_PHONE ? (
              <>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="whatsapp-button"
                >
                  {t("whatsappChat")}
                </a>

                <a
                  href={`tel:${CONTACT_PHONE}`}
                  className="call-button"
                >
                  {t("callNow")}
                </a>
              </>
            ) : (
              <p>{t("contactNumberComingSoon")}</p>
            )}
          </div>

          <p>{t("whatsappIntro")}</p>
        </div>

        <div className="contact-form-box">
          <h2>{t("sendUsMessage")}</h2>
          <p>{t("contactFormIntro")}</p>

          {statusMessage && (
            <div className={`success-message ${statusType}`}>
              {statusMessage}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            <label>{t("name")}</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder={t("enterYourName")}
              required
            />

            <label>{t("phone")}</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder={t("enterMobileNumber")}
              pattern="[0-9]{10}"
              maxLength="10"
              title={t("validMobileTitle")}
              required
            />

            <label>{t("email")}</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder={t("enterEmail")}
            />

            <label>{t("message")}</label>
            <textarea
              name="message"
              rows="5"
              value={formData.message}
              onChange={handleChange}
              placeholder={t("writeMessage")}
              required
            />

            <button type="submit" disabled={submitting}>
              {submitting ? t("contactSubmitting") : t("submit")}
            </button>

          </form>
        </div>

      </section>

      <section className="contact-map-section">
        <h2>{t("findUsInShrigonda")}</h2>

        <iframe
          title="KD Properties Location"
          src="https://www.google.com/maps?q=Shrigonda,Maharashtra&output=embed"
          width="100%"
          height="350"
          style={{ border: 0 }}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </section>

    </main>
  );
};

export default Contact;
