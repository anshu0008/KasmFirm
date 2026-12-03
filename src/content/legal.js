export const LEGAL_UPDATED = '12 November 2026';

export const legalDocuments = {
  privacy: {
    title: 'Privacy Policy',
    description: 'How KASM & Co. handles personal information on this website, in enquiries, and in the staff portal.',
    intro: 'KASM & Co., Chartered Accountants (ICAI FRN 148920W), operates this website and the staff portal. This policy explains what we collect, why we collect it, and who helps us run the service. It is not a substitute for an engagement letter.',
    sections: [
      {
        heading: 'Information you give us',
        body: 'When you send an enquiry, book a consultation, or subscribe to a briefing, we collect the details you type: name, email, phone, company, and your message. Newsletter subscribers can unsubscribe from the link in each briefing. Privacy requests go to audit@kasm.co.in.',
      },
      {
        heading: 'Staff sign-in',
        body: 'Staff sign in with Google. We receive the Google account email and basic profile so we can match that person to the staff list. An email that is not an active staff address is refused, and no portal access is granted. We do not ask staff for a password on this site.',
      },
      {
        heading: 'Google Calendar',
        body: 'A staff member may connect Google Calendar so the firm can create one consultation event and a Google Meet link on the calendar they choose. The app requests the Google Calendar events permission and the account email for that connection. We store a refresh token for that purpose. We use it to create or update that consultation event. We do not use Calendar data for advertising, and we do not sell it.',
      },
      {
        heading: 'Limited use of Google user data',
        body: 'Use of information received from Google APIs adheres to the Google API Services User Data Policy, including the Limited Use requirements. Google user data is used only to provide the staff sign-in and consultation scheduling features described here. It is not transferred to others except to provide those features, to comply with law, or as part of a merger with notice. Humans at the firm do not read Google user data except to provide support, for security, to comply with law, or after the user has given permission.',
      },
      {
        heading: 'Technical data',
        body: 'The site and forms use Google reCAPTCHA to reduce abuse. reCAPTCHA receives technical information about the visit under Google’s terms. Staff sessions are kept in the browser for that visit. Hosting and error logs may include the page requested and a browser identifier.',
      },
      {
        heading: 'How we use information',
        body: 'We use enquiry and subscriber details to reply, arrange a meeting, send a briefing the person asked for, and keep a record of that request. We use staff account data to operate the portal. We do not sell personal information.',
      },
      {
        heading: 'Who processes it',
        body: 'Supabase stores the firm database, staff sign-in, and files. Resend sends enquiry, briefing, and notice email from notifications.kasm.co.in. Google provides sign-in, Calendar, Meet, and reCAPTCHA. Vercel hosts the website. These providers act for the firm. Client working papers shared after an engagement are governed by that engagement, not by this website policy.',
      },
      {
        heading: 'How long we keep it',
        body: 'We keep enquiry, subscriber, and staff records for as long as we need them to answer the request, run the portal, and meet professional record-keeping duties. Marketing mail stops when a person unsubscribes. A person may ask audit@kasm.co.in to correct enquiry or subscriber details, or to delete them where the firm is not required to keep the record.',
      },
      {
        heading: 'Children',
        body: 'This website is for businesses and adult clients. We do not knowingly collect information from children.',
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    description: 'Rules for using the KASM & Co. website and the boundary before a professional engagement begins.',
    intro: 'These terms cover use of the KASM & Co. website and staff portal. Professional work starts only when the firm and the client agree an engagement in writing.',
    sections: [
      {
        heading: 'Information, not advice',
        body: 'Articles, service descriptions, and other website content are general information. They do not create a client relationship and they are not legal, tax, or accounting advice for your facts.',
      },
      {
        heading: 'Enquiries',
        body: 'Sending a contact form or a consultation request asks the firm to respond. It does not appoint KASM & Co. as your accountant or adviser, and it does not set a fee.',
      },
      {
        heading: 'Engagements',
        body: 'Scope, fees, confidentiality, and deliverables are set in the engagement letter. If that letter and this page differ, the engagement letter governs the professional work.',
      },
      {
        heading: 'Staff portal',
        body: 'The portal is for people the firm has added to the active staff list. Access is through the Google account named on that list. Removing a person from the list ends portal access. It does not delete their Google account.',
      },
      {
        heading: 'Acceptable use',
        body: 'Do not misuse the forms, attempt to access another person’s portal, or upload anything you do not have the right to send. We may refuse a request that is abusive or outside the firm’s practice.',
      },
      {
        heading: 'Accuracy and liability',
        body: 'We aim to keep the site current and make no warranty that every page is complete. To the extent the law allows, KASM & Co. is not liable for a decision taken only from website content.',
      },
      {
        heading: 'Governing law',
        body: 'These terms are governed by the laws of India. Disputes about use of the website are subject to the courts at Raipur, Chhattisgarh, unless an engagement letter names another forum.',
      },
    ],
  },
  ethics: {
    title: 'ICAI Ethics Notice',
    description: 'How this website sits within the ICAI Code of Ethics for Chartered Accountants.',
    intro: 'KASM & Co. is a firm of Chartered Accountants registered with the Institute of Chartered Accountants of India, FRN 148920W. This notice explains the limits of the website. It does not replace the ICAI Code of Ethics.',
    sections: [
      {
        heading: 'No solicitation',
        body: 'Chartered Accountants in India are not permitted to solicit clients. The pages on this site describe the firm and its work so that a person who is already looking for the firm can read that information and write to us. A page, article, or form is not an invitation to appoint the firm, and it is not a claim that the firm is the right adviser for every reader.',
      },
      {
        heading: 'Communication on request',
        body: 'A consultation or contact form is a request from you. The firm may reply to that request. Replying does not, by itself, start a professional engagement.',
      },
      {
        heading: 'No advice from the website',
        body: 'Nothing on this site is formal legal, tax, audit, or accounting advice. Advice is given only after the facts are known and an engagement is agreed.',
      },
      {
        heading: 'Confidentiality',
        body: 'Information a client later shares under an engagement is held under the ICAI Code of Ethics, the engagement letter, and applicable law. Please do not send secret working papers through the public contact form.',
      },
      {
        heading: 'Firm identity',
        body: 'KASM & Co., Chartered Accountants. ICAI Firm Registration Number 148920W. Office: 402, Lotus Corporate Park, Civil Lines, Raipur, Chhattisgarh 492001. Privacy requests: audit@kasm.co.in.',
      },
    ],
  },
};
