const nodemailer = require('nodemailer');

async function testGmail(port, secure) {
  console.log(`\n========================================`);
  console.log(`Testing Gmail SMTP with port ${port} (secure: ${secure})...`);
  console.log(`User: supioffical1109@gmail.com`);

  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: port,
    secure: secure,
    auth: {
      user: 'supioffical1109@gmail.com',
      pass: 'XpertWebSolution1@',
    },
    tls: {
      rejectUnauthorized: false,
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
  });

  try {
    const verified = await transporter.verify();
    console.log(`Transporter verification SUCCESS!`, verified);

    const info = await transporter.sendMail({
      from: '"Xpert Web Solution (Gmail Test)" <supioffical1109@gmail.com>',
      to: 'vagheladevr@gmail.com',
      subject: 'XWS Gmail SMTP Test Verification',
      text: 'This is a test email sent via Gmail SMTP (supioffical1109@gmail.com) from Xpert Web Solution.',
      html: '<p>This is a test email sent via <b>Gmail SMTP (supioffical1109@gmail.com)</b> from <b>Xpert Web Solution</b>.</p>',
    });

    console.log(`Email sent successfully! MessageId: ${info.messageId}`);
    return true;
  } catch (err) {
    console.error(`Gmail SMTP Failed on port ${port}:`);
    console.error(`Code: ${err.code}`);
    console.error(`Message: ${err.message}`);
    if (err.response) console.error(`Response: ${err.response}`);
    return false;
  }
}

async function run() {
  const res465 = await testGmail(465, true);
  if (!res465) {
    const res587 = await testGmail(587, false);
  }
}

run();
