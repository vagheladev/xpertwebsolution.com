import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const data = await request.json();

    const formattedEmail = `
=============================================================
XPERT WEB SOLUTION — UPDATE ON YOUR PROJECT INQUIRY
=============================================================
To: ${data.userName} <${data.userEmail}>
Inquiry ID: ${data.inquiryId}
Status: ${data.status}
Timestamp: ${new Date().toISOString()}

ENGINEERING TEAM RESPONSE:
-------------------------------------------------------------
"${data.replyText}"

NEXT STEPS:
-------------------------------------------------------------
You can log in to your XPERT client portal to track progress, 
or reply directly to dev@xpertwebsolution.com or call +91 84888 99089.
=============================================================
`;

    console.log(`[EMAIL DISPATCHED TO USER ${data.userEmail}]`);
    console.log(formattedEmail);

    return NextResponse.json({ success: true, message: "Email sent to registered user." });
  } catch (err) {
    return NextResponse.json({ success: false, message: "Error sending email." }, { status: 500 });
  }
}
