import { Op } from 'sequelize';
import db from '../api.kkpus.id/models/index.js';

async function main() {
  await db.sequelize.authenticate();
  console.log('✅ DB connected');

  const records = await db.MemberRegistration.findAll({
    where: {
      [Op.or]: [
        { ktp_photo_path: { [Op.like]: '/%' } },
        { selfie_photo_path: { [Op.like]: '/%' } },
      ],
    },
  });

  console.log('🔎 Found ' + records.length + ' registrations');

  for (const reg of records) {
    const cleanKtp = reg.ktp_photo_path?.replace(/^\/+/, '') ?? '';
    const cleanSelfie = reg.selfie_photo_path?.replace(/^\/+/, '') ?? '';

    const stripApiFiles = (p) => (p ? p.replace(/^\/api\/files\//, '') : p);

    const finalKtp = stripApiFiles(cleanKtp);
    const finalSelfie = stripApiFiles(cleanSelfie);

    if (finalKtp !== reg.ktp_photo_path || finalSelfie !== reg.selfie_photo_path) {
      await reg.update({
        ktp_photo_path: finalKtp,
        selfie_photo_path: finalSelfie,
      });
      console.log('✅ Updated registrasi ' + reg.id);
    }
  }

  console.log('🏁 Migration completed');
  process.exit(0);
}

main().catch(err => {
  console.error('❌ Error during migration:', err);
  process.exit(1);
});