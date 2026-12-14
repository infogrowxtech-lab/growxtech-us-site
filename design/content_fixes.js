/* Exact-once corrections to the text of generated pages (course, post, city
   pages), applied by design/convert.js after conversion. Keyed by the page's
   source name. Each pair must match exactly once or the build stops. */
'use strict';
module.exports = {
  // The OPT start date (and the unemployment clock) comes from the EAD card, not the I-20.
  'blog-opt-90-day-unemployment-rule-explained.html': [
    ['The unemployment clock starts on the OPT start date printed on your Form I-20, the date USCIS approved your OPT to begin.',
     'The unemployment clock starts on the OPT start date printed on your EAD card (Form I-766), the first day your OPT employment authorization is valid.'],
    ['On the OPT start date listed on your Form I-20, not your graduation date.',
     'On the OPT start date printed on your EAD card (Form I-766), not your graduation date.'],
    ['The clock starts on your I-20 date, not your graduation date',
     'The clock starts on your EAD start date, not your graduation date']
  ]
  ,
  // The site has forms, a chat assistant and analytics: say what each collects and how long it is kept.
  'privacy-policy.html': [
    ['Last updated · 27 August 2026', 'Last updated · 14 December 2026'],
    ['<p>We only collect information you choose to give us. This website does not require you to create an account, and it has no sign-up forms.</p>',
     '<p>We only collect information you choose to give us. This website does not require you to create an account. You share information with us when you use one of the forms or tools below, or contact us directly.</p>\n' +
     '      <ul>\n' +
     '        <li><strong>Newsletter</strong>, your email address, when you subscribe to job market updates in the site footer. You can ask us to remove you at any time.</li>\n' +
     '        <li><strong>Contact and call-back form</strong>, your name, email, phone number, WhatsApp number, target country, the help you need, a preferred call time and time zone, your message, your contact consent, and your resume if you choose to attach one.</li>\n' +
     '        <li><strong>Referral form</strong>, your name and email or phone, and your friend&#8217;s name, email or phone, the role they are looking for, and your confirmation that your friend agreed to be contacted.</li>\n' +
     '        <li><strong>Resume and LinkedIn score</strong>, the resume or profile text is scored in your browser. If you ask for a detailed review, we receive your email address and your score.</li>\n' +
     '        <li><strong>Charlie, our chat assistant</strong>, the messages you type. They are sent to an AI provider to generate answers, and if you ask for a person, to our team so an advisor can reply. Please do not share passwords, ID numbers or payment details in the chat.</li>\n' +
     '        <li><strong>WhatsApp, phone and email</strong>, whatever you send us there, such as your resume and questions. WhatsApp messages are also handled under WhatsApp&#8217;s own privacy policy.</li>\n' +
     '      </ul>\n' +
     '      <p>Form submissions are stored by our website host (Netlify) and copied to our internal leads sheet, so an advisor can follow up. We also use this information:</p>'],
    ['<li><strong>Service providers</strong>, the payment processor that handles your transaction, and the communication and file-storage tools we use to run the business.</li>',
     '<li><strong>Service providers</strong>, the payment processor that handles your transaction, our website host (Netlify), which receives form submissions, the AI provider that powers Charlie&#8217;s answers, Google, which provides our leads sheet and website analytics, WhatsApp, and the communication and file-storage tools we use to run the business.</li>'],
    ['<p>We keep your career documents and service records for as long as you are an active client and for a reasonable period afterwards, so we can help with your next move and meet accounting and legal requirements. You can ask us to delete your information at any time, see below.</p>',
     '<p>We keep your career documents and service records for as long as you are an active client and for a reasonable period afterwards, so we can help with your next move and meet accounting and legal requirements. Enquiries and referrals that do not lead to a service are kept only as long as we need them to follow up. Newsletter addresses are kept until you ask us to remove them. Chat conversations handed to our team are kept only as long as needed to answer you. You can ask us to delete your information at any time, see below.</p>'],
    ["<p>This website does not set advertising or tracking cookies, and does not run third-party advertising. The site loads web fonts from Google Fonts, which means your browser makes a request to Google's servers when the page loads. If we add analytics or other tracking in future, we will update this policy first.</p>",
     "<p>This website does not run third-party advertising. We use Google Analytics to understand how visitors use the site, such as which pages are viewed. It sets cookies and collects data like your approximate location, device and browser. The site also loads web fonts from Google Fonts, which means your browser makes a request to Google's servers when the page loads. Charlie and some tools store small settings in your browser&#8217;s local storage so the chat and forms work.</p>"]
  ]
};
