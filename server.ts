import express from "express";
import path from "path";
import nodemailer from "nodemailer";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// API endpoint to process form submission and email sending.
app.post("/api/submit-form", async (req, res) => {
  try {
    const { name, age, snapchat, orientation, selectedProducts, bombCount, cashAmount, location, meetingDate, meetingTime, city, district } = req.body;

    // Build the Arabic text summarizing the submission
    let productsSummary = "";
    if (selectedProducts && selectedProducts.length > 0) {
      productsSummary = selectedProducts.map((p: string) => {
        if (p === "قنابل") return `قنابل (الكمية: ${bombCount})`;
        if (p === "مبلغ كاش") return `مبلغ كاش (المبلغ المطلوب: ${cashAmount} ريال)`;
        if (p === "مقابله") return `مقابلة حية (التاريخ: ${meetingDate || 'غير محدد'}، الوقت: ${meetingTime || 'غير محدد'})`;
        return p;
      }).join("، ");
    } else {
      productsSummary = "لا يوجد";
    }

    const locationSummary = location 
      ? `خط العرض: ${location.lat}, خط الطول: ${location.lng}${location.address ? ` (العنوان: ${location.address})` : ""}`
      : "لم يتم تحديد موقع";

    const emailContentHtml = `
      <div dir="rtl" style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eaeaea; border-radius: 8px; background-color: #fcfcfc;">
        <h2 style="color: #4f46e5; border-bottom: 2px solid #e0e7ff; padding-bottom: 10px; margin-bottom: 20px;">طلب جديد - تفاصيل الاستمارة</h2>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #f0f0f0; font-weight: bold; width: 150px;">الاسم المستعار:</td>
            <td style="padding: 10px; border-bottom: 1px solid #f0f0f0;">${name || 'غير محدد'}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #f0f0f0; font-weight: bold;">العمر:</td>
            <td style="padding: 10px; border-bottom: 1px solid #f0f0f0;">${age || 'غير محدد'}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #f0f0f0; font-weight: bold;">سناب شات غير رسمي:</td>
            <td style="padding: 10px; border-bottom: 1px solid #f0f0f0; direction: ltr; text-align: right;">${snapchat || 'غير محدد'}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #f0f0f0; font-weight: bold;">الميول:</td>
            <td style="padding: 10px; border-bottom: 1px solid #f0f0f0;">${orientation || 'غير محدد'}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #f0f0f0; font-weight: bold;">المدينة:</td>
            <td style="padding: 10px; border-bottom: 1px solid #f0f0f0;">${city || 'غير محدد'}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #f0f0f0; font-weight: bold;">الحي:</td>
            <td style="padding: 10px; border-bottom: 1px solid #f0f0f0;">${district || 'غير محدد'}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #f0f0f0; font-weight: bold;">المنتجات المطلوبة:</td>
            <td style="padding: 10px; border-bottom: 1px solid #f0f0f0; color: #1e1b4b; background-color: #f5f3ff; border-radius: 4px; padding: 6px 12px; display: inline-block;">${productsSummary}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #f0f0f0; font-weight: bold;">الموقع الجغرافي المحدد:</td>
            <td style="padding: 10px; border-bottom: 1px solid #f0f0f0;">${locationSummary}</td>
          </tr>
        </table>
        
        ${location ? `
        <div style="margin-top: 15px; margin-bottom: 15px;">
          <a href="https://www.google.com/maps/search/?api=1&query=${location.lat},${location.lng}" target="_blank" style="display: inline-block; background-color: #4f46e5; color: white; padding: 10px 18px; border-radius: 6px; text-decoration: none; font-weight: 500; font-size: 14px;">عرض الموقع على خرائط جوجل 🌍</a>
        </div>
        ` : ''}

        <footer style="margin-top: 30px; font-size: 12px; color: #9ca3af; text-align: center; border-top: 1px solid #f0f0f0; padding-top: 10px;">
          هذا البريد مرسل تلقائياً من نظام استمارة الجوال الإلكترونية النشط.
        </footer>
      </div>
    `;

    // Setup mail carrier & robust cleaning for environments with copied name-prefixes in values
    let smtpHost = process.env.SMTP_HOST ? String(process.env.SMTP_HOST).trim() : "";
    if (smtpHost.startsWith("SMTP_HOST=")) {
      smtpHost = smtpHost.substring("SMTP_HOST=".length).trim();
    }
    smtpHost = smtpHost.replace(/^['"]|['"]$/g, '').trim();

    let smtpPortStr = process.env.SMTP_PORT ? String(process.env.SMTP_PORT).trim() : "";
    if (smtpPortStr.startsWith("SMTP_PORT=")) {
      smtpPortStr = smtpPortStr.substring("SMTP_PORT=".length).trim();
    }
    smtpPortStr = smtpPortStr.replace(/^['"]|['"]$/g, '').trim();

    let smtpUser = process.env.SMTP_USER ? String(process.env.SMTP_USER).trim() : "";
    if (smtpUser.startsWith("SMTP_USER=")) {
      smtpUser = smtpUser.substring("SMTP_USER=".length).trim();
    }
    smtpUser = smtpUser.replace(/^['"]|['"]$/g, '').trim();

    let smtpPass = process.env.SMTP_PASS ? String(process.env.SMTP_PASS).trim() : "";
    if (smtpPass.startsWith("SMTP_PASS=")) {
      smtpPass = smtpPass.substring("SMTP_PASS=".length).trim();
    }
    smtpPass = smtpPass.replace(/^['"]|['"]$/g, '').trim();

    let destEmail = process.env.RECEIVER_EMAIL ? String(process.env.RECEIVER_EMAIL).trim() : "";
    if (destEmail.startsWith("RECEIVER_EMAIL=")) {
      destEmail = destEmail.substring("RECEIVER_EMAIL=".length).trim();
    }
    destEmail = destEmail.replace(/^['"]|['"]$/g, '').trim();
    if (!destEmail) {
      destEmail = "mjooode99999@gmail.com";
    }

    let transporter;

    if (smtpHost && smtpUser) {
      console.log(`Using custom SMTP configuration: Host=[${smtpHost}], User=[${smtpUser}], Port=[${smtpPortStr || "587"}]`);
      transporter = nodemailer.createTransport({
        host: smtpHost,
        port: parseInt(smtpPortStr || "587", 10),
        secure: smtpPortStr === "465",
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });
    } else {
      console.log("No SMTP settings in environment. Generating a temporary Ethereal test account...");
      try {
        const testAccount = await nodemailer.createTestAccount();
        transporter = nodemailer.createTransport({
          host: "smtp.ethereal.email",
          port: 587,
          secure: false,
          auth: {
            user: testAccount.user,
            pass: testAccount.pass,
          },
        });
      } catch (err) {
        console.error("Failed to generate test Ethereal account. Using a direct console print transport fallback.");
        transporter = nodemailer.createTransport({
          streamTransport: true,
          newline: "windows",
        });
      }
    }

    const info = await transporter.sendMail({
      from: `"الاستمارة الالكترونية" <${smtpUser || "noreply@form-system.local"}>`,
      to: destEmail,
      subject: `طلب جديد من الاسم: ${name || "مستعار"} | تفاصيل استمارة الجوال`,
      html: emailContentHtml,
    });

    console.log("Email Notification successfully dispatched:");
    if (nodemailer.getTestMessageUrl(info)) {
      console.log(`[Ethereal Sandbox] Demo receipt view URL: ${nodemailer.getTestMessageUrl(info)}`);
    }

    return res.json({
      success: true,
      message: "تم إرسال الطلب وإشعار البريد الإلكتروني بنجاح!",
      info: nodemailer.getTestMessageUrl(info) ? { testUrl: nodemailer.getTestMessageUrl(info) } : null
    });

  } catch (error: any) {
    console.error("Error during mail submission: ", error);
    return res.status(500).json({
      success: false,
      message: "حدث خطأ أثناء محاولة إرسال الطلب للايميل. الرجاء المحاولة مرة أخرى.",
      error: error.message
    });
  }
});

// Wrap async startup config to avoid top level await errors in ESBuild bundles
async function bootstrap() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] Active on host 0.0.0.0 port ${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error("Unhandled bootstrap error:", err);
});
