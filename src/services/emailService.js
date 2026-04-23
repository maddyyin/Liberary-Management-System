import emailjs from '@emailjs/browser';

/**
 * Send a welcome email to a newly registered reader using EmailJS
 * @param {Object} readerData - Details of the reader
 */
export const sendWelcomeEmail = async (readerData) => {
  const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

  if (!serviceId || !templateId || !publicKey) {
    console.warn("EmailJS credentials are not configured in your .env.local file. Welcome email bypassed.");
    return { success: false, reason: "missing_credentials" };
  }

  try {
    const templateParams = {
      to_name: readerData.name,
      to_email: readerData.email,
      membership_id: readerData.membershipId,
      reply_to: 'admin@library.com'
    };

    const response = await emailjs.send(serviceId, templateId, templateParams, publicKey);
    console.log("Welcome email sent!", response.status, response.text);
    return { success: true };
  } catch (error) {
    const errMsg = error?.text || error?.message || JSON.stringify(error);
    console.error("Failed to send welcome email:", errMsg);
    return { success: false, error: errMsg };
  }
};

/**
 * Send a book issued confirmation email to the reader
 * @param {Object} reader - Reader data ({ name, email })
 * @param {Object} book - Book data ({ title })
 * @param {string} dueDate - ISO string of the due date
 */
export const sendBookIssuedEmail = async (reader, book, dueDate) => {
  const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const templateId = import.meta.env.VITE_EMAILJS_ISSUED_TEMPLATE_ID;
  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

  if (!serviceId || !templateId || !publicKey) {
    console.warn("EmailJS issued template is not configured. Email bypassed.");
    return { success: false, reason: "missing_credentials" };
  }

  try {
    const formattedDueDate = new Date(dueDate).toLocaleDateString('en-IN', {
      year: 'numeric', month: 'long', day: 'numeric'
    });

    const templateParams = {
      to_name: reader.name,
      to_email: reader.email,
      book_title: book.title,
      issue_date: new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }),
      due_date: formattedDueDate,
      reply_to: 'admin@library.com'
    };

    const response = await emailjs.send(serviceId, templateId, templateParams, publicKey);
    console.log('Book issued email sent!', response.status);
    return { success: true };
  } catch (error) {
    const errMsg = error?.text || error?.message || JSON.stringify(error);
    console.error('Failed to send book issued email:', errMsg);
    return { success: false, error: errMsg };
  }
};
