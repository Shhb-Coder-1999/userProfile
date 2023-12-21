// eslint-disable-next-line @typescript-eslint/no-var-requires
const nodemailer = require('nodemailer');
// eslint-disable-next-line @typescript-eslint/no-var-requires
// const sendMail = require('sendmail')();

async function SENDMAIL(to, subject, text) {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: 'robottrader767@gmail.com',
      pass: 'vjwjebeszfjupvlb',
    },
  });

  const mailOptions = {
    from: 'robottrader',
    to,
    subject,
    text,
  };

  await transporter.sendMail(mailOptions);
}
SENDMAIL('irvaniali79@gmail.com', 'testRobot', 'trigged');
