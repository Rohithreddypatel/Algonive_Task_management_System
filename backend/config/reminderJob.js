const cron = require('node-cron');
const nodemailer = require('nodemailer');
const Task = require('../models/Task');
const User = require('../models/User');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendReminderEmail = async (to, name, taskTitle, dueDate) => {
  try {
    await transporter.sendMail({
      from: `"Algonive_Task_management_System" <${process.env.EMAIL_USER}>`,
      to,
      subject: `Task Due Tomorrow: "${taskTitle}"`,
      html: `
        <div style="font-family: 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; background: #0f172a; color: #e2e8f0; padding: 40px; border-radius: 12px;">
          <h1 style="color: #6366f1; font-size: 28px; margin-bottom: 8px;">TaskFlow</h1>
          <p style="color: #94a3b8; font-size: 14px; margin-bottom: 32px;">Deadline Reminder</p>
          
          <h2 style="color: #f1f5f9; font-size: 20px;">Hi ${name},</h2>
          <p style="color: #94a3b8; font-size: 16px; line-height: 1.6;">
            You have a task due tomorrow. Don't let it slip through!
          </p>
          
          <div style="background: #1e293b; border-left: 4px solid #6366f1; padding: 20px; border-radius: 8px; margin: 24px 0;">
            <p style="color: #6366f1; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 8px;">Task</p>
            <h3 style="color: #f1f5f9; font-size: 18px; margin: 0 0 8px;">${taskTitle}</h3>
            <p style="color: #94a3b8; font-size: 14px; margin: 0;">
              Due: <strong style="color: #f97316;">${new Date(dueDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</strong>
            </p>
          </div>
          
          <a href="${process.env.CLIENT_URL}" style="display: inline-block; background: #6366f1; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; margin-top: 16px;">
            Open TaskFlow →
          </a>
          
          <p style="color: #475569; font-size: 12px; margin-top: 32px;">
            You're receiving this because you have deadline reminders enabled in TaskFlow.
          </p>
        </div>
      `,
    });
    console.log(` Reminder sent to ${to} for task: ${taskTitle}`);
  } catch (error) {
    console.error(` Failed to send reminder to ${to}:`, error.message);
  }
};

const startReminderJob = () => {
  // Run every day at 8:00 AM
  cron.schedule('0 8 * * *', async () => {
    console.log('Running deadline reminder job...');

    try {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);
      const dayAfterTomorrow = new Date(tomorrow);
      dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1);

      const tasks = await Task.find({
        status: { $ne: 'completed' },
        dueDate: { $gte: tomorrow, $lt: dayAfterTomorrow },
        reminderSent: false,
      }).populate('assignedTo', 'name email notificationsEnabled');

      for (const task of tasks) {
        if (
          task.assignedTo &&
          task.assignedTo.notificationsEnabled &&
          task.assignedTo.email
        ) {
          await sendReminderEmail(
            task.assignedTo.email,
            task.assignedTo.name,
            task.title,
            task.dueDate
          );
          await Task.findByIdAndUpdate(task._id, { reminderSent: true });
        }
      }

      console.log(`Processed ${tasks.length} deadline reminders`);
    } catch (error) {
      console.error('Reminder job error:', error.message);
    }
  });

  console.log('Deadline reminder cron job scheduled (daily at 8:00 AM)');
};

module.exports = { startReminderJob };
