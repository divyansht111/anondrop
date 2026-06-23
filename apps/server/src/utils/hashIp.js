import crypto from 'crypto';

const hashIp = (ip) => {
  if (!ip) return null;
  const salt = process.env.IP_HASH_SALT || 'anondrop-default-salt';
  return crypto
    .createHash('sha256')
    .update(ip + salt)
    .digest('hex')
    .substring(0, 16);
};

export default hashIp;
