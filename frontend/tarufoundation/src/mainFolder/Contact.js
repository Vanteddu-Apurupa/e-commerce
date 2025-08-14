import React from "react";

const Contact = () => {
    return (
        <div>
            <h1>Contact Us</h1>
            <p>If you have any questions or would like to get in touch with us, please fill out the form below:</p>
            <form>
                <label htmlFor="name">Name:</label><br />
                <input type="text" id="name" name="name" required /><br />
                <label htmlFor="email">Email:</label><br />
                <input type="email" id="email" name="email" required /><br />
                <label htmlFor="message">Message:</label><br />
                <textarea id="message" name="message" rows="4" required></textarea><br />
                <button type="submit">Submit</button>
            </form>
        </div>
    );
}
export default Contact;