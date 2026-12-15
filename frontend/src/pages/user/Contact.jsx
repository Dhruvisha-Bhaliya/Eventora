import React, { useState } from "react";
import { Link } from "react-router-dom";
import MainLayout from "../../layouts/user/MainLayout";
import Toast from "../../components/user/Toast";
import { submitContactMessage } from "../../services/api";
import "../../styles/user/Contact.css";


const Contact = () => {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        subject: "",
        message: ""
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [toast, setToast] = useState(null);
    const [referenceId, setReferenceId] = useState(null);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const response = await submitContactMessage(formData);

            setToast({
                type: "success",
                message: response.message
            });
            setReferenceId(response.contact_message_id);
            setFormData({
                name: "",
                email: "",
                subject: "",
                message: ""
            });
        } catch (error) {
            setToast({
                type: "error",
                message: error.message || "Unable to send your message."
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <MainLayout>
            {toast && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast(null)}
                />
            )}

            <div className="contact-page">

                <div className="contact-header">
                    <h1>Contact Us</h1>
                    <p>
                        Have questions about an event or your registration?
                        We are here to help.
                    </p>
                </div>

                <div className="contact-container">

                    <div className="contact-info">
                        <h2>Get In Touch</h2>

                        <p>
                            If you have any questions, suggestions, or need
                            assistance with Eventora, feel free to contact us.
                        </p>

                        <div className="contact-item">
                            <h3>Email</h3>
                            <p>support@eventora.com</p>
                        </div>

                        <div className="contact-item">
                            <h3>Phone</h3>
                            <p>+91 98765 43210</p>
                        </div>

                        <div className="contact-item">
                            <h3>Address</h3>
                            <p>
                                Eventora Office,
                                <br />
                                Surat, Gujarat, India
                            </p>
                        </div>

                        <div className="contact-item">
                            <h3>Support Hours</h3>
                            <p>
                                Monday - Friday
                                <br />
                                9:00 AM - 6:00 PM
                            </p>
                        </div>
                    </div>

                    <div className="contact-form-section">

                        <h2>Send Us a Message</h2>

                        <form onSubmit={handleSubmit}>

                            <div className="form-group">
                                <label htmlFor="name">
                                    Full Name
                                </label>

                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Enter your name"
                                    minLength="2"
                                    maxLength="100"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="email">
                                    Email
                                </label>

                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="Enter your email"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="subject">
                                    Subject
                                </label>

                                <input
                                    type="text"
                                    id="subject"
                                    name="subject"
                                    value={formData.subject}
                                    onChange={handleChange}
                                    placeholder="Enter subject"
                                    minLength="3"
                                    maxLength="200"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="message">
                                    Message
                                </label>

                                <textarea
                                    id="message"
                                    name="message"
                                    value={formData.message}
                                    onChange={handleChange}
                                    placeholder="Write your message..."
                                    rows="5"
                                    minLength="10"
                                    maxLength="5000"
                                    required
                                ></textarea>
                            </div>

                            <button
                                type="submit"
                                className="contact-submit"
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? "Sending..." : "Send Message"}
                            </button>

                        </form>

                        <div className="contact-status-access">
                            <div>
                                <strong>Already submitted a message?</strong>
                                <p>Use your reference ID and email to check its latest status.</p>
                            </div>
                            <Link to="/contact/status">Check status</Link>
                        </div>

                        {referenceId && (
                            <div className="contact-reference" role="status">
                                <strong>Your reference ID: #{referenceId}</strong>
                                <p>Save this ID and use it to check your message status.</p>
                            </div>
                        )}

                    </div>

                </div>

            </div>

        </MainLayout>
    );
};

export default Contact;

