import React, { useState } from "react";
import MainLayout from "../../layouts/user/MainLayout";
import "../../styles/user/Contact.css";


const Contact = () => {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        subject: "",
        message: ""
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        alert("Thank you for contacting Eventora!");

        setFormData({
            name: "",
            email: "",
            subject: "",
            message: ""
        });
    };

    return (
        <MainLayout>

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
                                    required
                                ></textarea>
                            </div>

                            <button
                                type="submit"
                                className="contact-submit"
                            >
                                Send Message
                            </button>

                        </form>

                    </div>

                </div>

            </div>

        </MainLayout>
    );
};

export default Contact;

