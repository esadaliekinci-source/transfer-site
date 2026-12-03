import { hashPassword } from "../src/lib/password";

const password = process.argv[2];

if (!password || password.length < 8) {
  console.error('Kullanım: npm run hash-password -- "guclu-bir-sifre"   (en az 8 karakter)');
  process.exit(1);
}

hashPassword(password).then((hash) => {
  console.log("\n.env dosyasına şu satırı yazın:\n");
  console.log(`ADMIN_PASSWORD_HASH=${hash}\n`);
});
