import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { User } from '../models/index.js';

async function generateUniqueUsername(displayName) {
  const base = displayName.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 20);
  let username = base;
  let counter = 1;
  while (await User.findOne({ username })) {
    username = base + counter;
    counter++;
  }
  return username;
}

export const configurePassport = () => {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL,
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          let user = await User.findOne({ googleId: profile.id });
          if (user) return done(null, user);

          user = await User.findOne({ email: profile.emails[0].value });
          if (user) {
            user.googleId = profile.id;
            if (!user.avatar && profile.photos?.[0]?.value) {
              user.avatar = profile.photos[0].value;
            }
            await user.save();
            return done(null, user);
          }

          const username = await generateUniqueUsername(profile.displayName);
          user = await User.create({
            googleId: profile.id,
            email: profile.emails[0].value,
            username,
            displayName: profile.displayName,
            avatar: profile.photos?.[0]?.value || '',
            isVerified: true,
          });
          done(null, user);
        } catch (error) {
          done(error, null);
        }
      }
    )
  );

  passport.serializeUser((user, done) => done(null, user._id));
  passport.deserializeUser(async (id, done) => {
    try {
      const user = await User.findById(id);
      done(null, user);
    } catch (error) {
      done(error, null);
    }
  });
};
