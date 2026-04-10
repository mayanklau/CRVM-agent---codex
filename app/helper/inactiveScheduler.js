const cron = require("node-cron");
const { Op } = require("sequelize");
const User = require("../module/models/user");
const constant = require("../config/constant");
const {createTransporter} = require("../core/transporter")


const sendEmail = async (adminEmail, userList) => {
    try {
        let transporter = await createTransporter();
        const info = await transporter.sendMail({
            from: constant.transporterDetails.username,
            to: adminEmail,
            subject: "Inactive User Alert",
            html: `
                <html>
                    <head>
                        <style>
                            body { font-family: Arial, sans-serif; color: #333; }
                            .container { background-color: #f9f9f9; padding: 20px; border-radius: 5px; }
                            .header { font-size: 18px; font-weight: bold; color: #d9534f; }
                            .user-list { margin-top: 10px; }
                        </style>
                    </head>
                    <body>
                        <div class="container">
                            <div class="header">Inactive User Notification</div>
                            <p>The following user have been inactive for over 60 days:</p>
                            <div class="user-list">
                                <pre>${userList}</pre>
                            </div>
                            <p>Please take necessary actions.</p>
                        </div>
                    </body>
                </html>
            `,
        });

        console.log(`Inactive user email sent to ${adminEmail}`);
        return true; 
    } catch (error) {
        console.error("Error sending email:", error);
        return false; 
    }
};

const main = async () => {
    try {
        console.log("Running inactive user check...");

        const sixtyDaysAgo = new Date();
        sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);

        const inactiveUsers = await User.findAll({
            where: {
                [Op.or]: [
                    { IsFirstLogin: 1, UpdatedDate: { [Op.lte]: sixtyDaysAgo } },
                    { 
                        [Op.and]: [
                            { [Op.or]: [{ LastLoginDate: null }, { LastLoginDate: { [Op.lte]: sixtyDaysAgo } }] }, 
                            { IsActive: 1 }
                        ]
                    }
                ]
            },
            attributes: ["Id", "FirstName", "LastName", "EmailId", "LastLoginDate"]
        });

        if (inactiveUsers.length > 0) {
            const userList = inactiveUsers.map(user => 
                `User ID: ${user.Id}, User Name: ${user.FirstName || "N/A"} ${user.LastName || "N/A"}, Email: ${user.EmailId}, Last Login: ${user.LastLoginDate || "Never"}`
            ).join("\n");

            const admin = await User.findOne({
                where: { RoleId: 1, IsActive: 1 },
                attributes: ["EmailId"]
            });

            if (!admin || !admin.EmailId) {
                console.error("No admin email found. Skipping email notification.");
                process.exit(1);
            }

            const emailSent = await sendEmail(admin.EmailId, userList);

            if (emailSent) {
                await User.update(
                    { IsActive: 0 },
                    { 
                        where: { 
                            [Op.or]: [{ LastLoginDate: null }, { LastLoginDate: { [Op.lte]: sixtyDaysAgo } }], 
                            IsActive: 1
                        }
                    }
                );
                console.log("Updated inactive users to IsActive = 0");
                process.exit(0);
            } else {
                console.error("Email failed to send. Skipping user update.");
                process.exit(1);
            }
        } else {
            console.log("No inactive users found.");
            process.exit(0);
        }
    } catch (error) {
        console.error("Error in scheduled task:", error);
        process.exit(1);
    }
};

main();