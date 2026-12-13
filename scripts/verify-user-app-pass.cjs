const nodemailer = require('nodemailer');

async function testGmail() {
  const passwordsToTry = ['eukidomyppzsprro', 'euki domy ppzs prro'];
  for (const pass of passwordsToTry) {
    console.log('Testing password format:', pass);
    try {
      const transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
        auth: {
          user: 'supioffical1109@gmail.com',
          pass: pass,
        },
        tls: { rejectUnauthorized: false }
      });

      await transporter.verify();
      console.log('SUCCESS! Verified connection to smtp.gmail.com with pass:', pass);

      const info = await transporter.sendMail({
        from: '"Xpert Web Solution System" <supioffical1109@gmail.com>',
        to: 'vagheladevr@gmail.com',
        subject: '[SMTP Verified] Gmail SMTP Engine Operational!',
        text: 'Hello, your Gmail SMTP engine (supioffical1109@gmail.com) is now fully verified and operational on Xpert Web Solution!',
      });

      console.log('Test email successfully sent! MessageId:', info.messageId);
      return pass;
    } catch (err) {
      console.error('Failed with format', pass, 'Error:', err.message);
    }
  }
}

testGmail().then(p => {
  if (p) console.log('WORKING_PASSWORD=' + p);
  else process.exit(1);
}).catch(console.error);
