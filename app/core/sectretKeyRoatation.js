const { Sequelize, DataTypes, Op } = require("sequelize");
const JwtKey = require("../module/models/jwtSecretKey");

async function getCurrentJwtKey() {
    try {
        let activeKey = await JwtKey.findOne({
            where: { IsActive: 1 },
            order: [["UpdatedDate", "DESC"]],
            attributes: ["Id", "SecretKey", "UpdatedDate"]
        });

        if (!activeKey || !activeKey.SecretKey) {  
            throw new Error("No active JWT key found in the database.");
        }

        const lastUpdated = new Date(activeKey.UpdatedDate);
        const now = new Date();
        const diffDays = Math.floor((now - lastUpdated) / (1000 * 60 * 60 * 24));

        if (diffDays >= 60) {
            const nextKey = await JwtKey.findOne({
                where: { IsActive: 0 },
                order: [["UpdatedDate", "ASC"]],
                attributes: ["Id", "SecretKey", "UpdatedDate"],
                limit: 1
            });

            if (nextKey) {
                await JwtKey.update({ IsActive: 0 }, { where: { Id: activeKey.Id } });
                await JwtKey.update(
                    { IsActive: 1, UpdatedDate: Sequelize.literal("CURRENT_TIMESTAMP") },
                    { where: { Id: nextKey.Id },limit: 1 }
                );

                activeKey = nextKey;
            }
        }

        return activeKey.SecretKey;
    } catch (error) {
        throw new Error("Failed to retrieve JWT key.");
    }
}

module.exports = { getCurrentJwtKey };
