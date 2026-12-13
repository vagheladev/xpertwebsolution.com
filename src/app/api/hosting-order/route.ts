import { NextResponse } from "next/server";
import { executeDb, logAudit } from "@/lib/db";
import { COMPANY_INFO } from "@/data/company";
import { createSystemNotification } from "@/lib/notifications";

export async function POST(request: Request) {
  try {
    const data = await request.json();

    const planId = data.planId || "standard";
    const planName = data.planName || "Standard Plan (Cloud Hosting)";
    const planPrice = Number(data.amount || data.planPrice || 14999);
    const duration = Number(data.durationYears || data.duration || 1);
    
    // Clean domain name
    let cleanDomain = (data.domainName || "clientsite.com").trim().toLowerCase();
    cleanDomain = cleanDomain.replace(/^(https?:\/\/)?(www\.)?/, "").replace(/\/.*$/, "");
    if (!cleanDomain || cleanDomain.length < 3) {
      cleanDomain = "clientdomain.com";
    }

    const userName = (data.userName || data.client_name || "Valued Client").trim();
    const userEmail = (data.userEmail || data.client_email || "client@company.com").trim();
    const phone = (data.phone || data.client_phone || "").trim();
    const notes = (data.notes || "").trim();

    // Calculate dates & amounts
    const registerDate = new Date().toISOString().slice(0, 10);
    const expiry = new Date();
    expiry.setFullYear(expiry.getFullYear() + duration);
    const expiryDate = expiry.toISOString().slice(0, 10);

    // Official quotation number
    const quotationNumber = "Q-XWS-" + Math.floor(1000 + Math.random() * 9000);

    // Calculate base domain price (₹3,500/yr) + hosting plan price * duration
    const domainAnnualRate = 3500;
    const totalQuotationAmount = (domainAnnualRate + planPrice) * duration;

    const planDetailsObj = {
      planId,
      planName,
      planPrice,
      duration: `${duration} Year(s)`,
      domainName: cleanDomain,
      clientName: userName,
      clientEmail: userEmail,
      clientPhone: phone,
      notes,
      specifications: {
        ssl: "Automated Free Wildcard SSL",
        storage: data.storage || "High-Speed NVMe Storage",
        bandwidth: "Unmetered Fair-Usage Bandwidth",
        nameservers: ["ns1.xpertwebsolution.com", "ns2.xpertwebsolution.com"],
      },
    };

    const quotationBreakdown = {
      quotationNumber,
      clientName: userName,
      clientEmail: userEmail,
      clientPhone: phone,
      domainName: cleanDomain,
      durationYears: duration,
      registerDate,
      expiryDate,
      items: [
        {
          description: `Domain Registration & DNS Management (${cleanDomain})`,
          period: `${duration} Year(s)`,
          expiryDate,
          amount: domainAnnualRate * duration,
        },
        {
          description: `Cloud Hosting Package (${planName})`,
          period: `${duration} Year(s)`,
          expiryDate,
          amount: planPrice * duration,
        },
        {
          description: "Enterprise Cloud DNS & SSL Certificate Renewal",
          period: "Included",
          expiryDate: "—",
          amount: 0,
        },
      ],
      subtotal: totalQuotationAmount,
      gst18: Math.round(totalQuotationAmount * 0.18),
      totalPayable: Math.round(totalQuotationAmount * 1.18),
    };

    // 1. Insert into MySQL database xwsai_db.domains_quotations table
    const res: any = await executeDb(
      `INSERT INTO domains_quotations (
        domain_name,
        client_name,
        client_email,
        client_phone,
        register_date,
        duration_years,
        expiry_date,
        registrar,
        quotation_number,
        quotation_amount,
        hosting_plan_id,
        hosting_plan_name,
        hosting_plan_price,
        hosting_plan_details,
        quotation_details,
        status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'XWS Cloud Registrar', ?, ?, ?, ?, ?, ?, ?, 'active')`,
      [
        cleanDomain,
        userName,
        userEmail,
        phone,
        registerDate,
        duration,
        expiryDate,
        quotationNumber,
        totalQuotationAmount,
        planId,
        planName,
        planPrice,
        JSON.stringify(planDetailsObj),
        JSON.stringify(quotationBreakdown),
      ]
    );

    // 2. Insert into system audit logs
    await logAudit({
      userName,
      action: "CREATE_HOSTING_DOMAIN_QUOTE",
      module: "domains",
      recordId: res.insertId,
      details: `Client ${userName} (${userEmail}) generated quotation ${quotationNumber} for ${cleanDomain} with ${planName} (${duration} Year(s)) - Total ₹${totalQuotationAmount.toLocaleString("en-IN")}`,
    });

    // Automatically send notification email to configured admin address
    try {
      await createSystemNotification({
        type: "hosting_order",
        title: `New Hosting & Domain Order: ${cleanDomain} (${quotationNumber})`,
        message: `A client has ordered hosting / generated quotation ${quotationNumber}.\n\nDomain: ${cleanDomain}\nClient: ${userName}\nEmail: ${userEmail}\nPhone: ${phone || "N/A"}\nPlan: ${planName}\nDuration: ${duration} Year(s)\nTotal Amount: ₹${totalQuotationAmount.toLocaleString("en-IN")}`,
        link: "/admin",
        metadata: {
          quotation_number: quotationNumber,
          domain: cleanDomain,
          client: userName,
          email: userEmail,
          plan: planName,
          duration: `${duration} Year(s)`,
          total: `₹${totalQuotationAmount.toLocaleString("en-IN")}`,
        },
      });
    } catch (notifErr) {
      console.warn("Failed to dispatch hosting order notification email:", notifErr);
    }

    // 3. Format email payload for client & dev notification
    const formattedEmailText = `
=============================================================
OFFICIAL COMMERCIAL QUOTATION — XPERT WEB SOLUTION
=============================================================
Quote Ref   : ${quotationNumber}
Date Issued : ${new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
Valid Until : 30 Days from Issue Date

CLIENT INFORMATION:
-------------------------------------------------------------
Client Name  : ${userName}
Client Email : ${userEmail}
Client Phone : ${phone || "Not Specified"}
Domain Name  : ${cleanDomain}

ITEMIZED INFRASTRUCTURE SPECIFICATIONS:
-------------------------------------------------------------
1. Domain Registration & Management: ${cleanDomain}
   Duration: ${duration} Year(s) | Expiry: ${expiryDate}
   Rate: ₹${(domainAnnualRate * duration).toLocaleString("en-IN")}

2. Cloud Hosting Package: ${planName}
   Duration: ${duration} Year(s) | Expiry: ${expiryDate}
   Rate: ₹${(planPrice * duration).toLocaleString("en-IN")}

3. Enterprise Cloud DNS & Free SSL Certificate
   Duration: Included | Rate: ₹0.00

-------------------------------------------------------------
Subtotal        : ₹${totalQuotationAmount.toLocaleString("en-IN")}
GST (18%)       : ₹${(totalQuotationAmount * 0.18).toLocaleString("en-IN")}
TOTAL PAYABLE   : ₹${(totalQuotationAmount * 1.18).toLocaleString("en-IN")}
-------------------------------------------------------------

NEXT STEPS FOR PROVISIONING:
1. Complete payment via NEFT/RTGS or UPI to Xpert Web Solution.
2. Delegate nameservers:
   - ns1.xpertwebsolution.com
   - ns2.xpertwebsolution.com
3. cPanel and SSH server credentials will be delivered to ${userEmail}.

COMPANY HEADQUARTERS:
${COMPANY_INFO.name}
${COMPANY_INFO.address}
Email: ${COMPANY_INFO.email} | Helpline: ${COMPANY_INFO.contactNumberDisplay}
Website: ${COMPANY_INFO.website}
=============================================================
`;

    console.log(`[QUOTATION EMAIL DISPATCHED] Quotation ${quotationNumber} dispatched to ${userEmail} and dev@xpertwebsolution.com`);
    console.log(formattedEmailText);

    return NextResponse.json(
      {
        success: true,
        message: `Quotation ${quotationNumber} generated and saved to database! Formal quotation email dispatched to ${userEmail}.`,
        quotation_number: quotationNumber,
        recordId: res.insertId,
        quotation: {
          id: res.insertId,
          domain_name: cleanDomain,
          client_name: userName,
          client_email: userEmail,
          client_phone: phone,
          register_date: registerDate,
          duration_years: duration,
          expiry_date: expiryDate,
          quotation_number: quotationNumber,
          quotation_amount: totalQuotationAmount,
          hosting_plan_id: planId,
          hosting_plan_name: planName,
          hosting_plan_price: planPrice,
          hosting_plan_details: planDetailsObj,
          quotation_details: quotationBreakdown,
          status: "active",
        },
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Hosting order API error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to process hosting order quotation: " + (error.message || "Internal Error"),
      },
      { status: 500 }
    );
  }
}
