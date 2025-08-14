const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../model/userModel');

passport.use(
  new GoogleStrategy(
    {
      clientID: '88424138298-ugvsn5606jt8phnk9321tc5i09ae63jl.apps.googleusercontent.com',
      clientSecret: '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',
      callbackURL: 'http://localhost:2014/users/auth/google/callback',
      scope: ['profile', 'email'],
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        let user = await User.findOne({ email: profile.emails[0].value });

        if (!user) {
          user = new User({
            fullname: profile.displayName,
            email: profile.emails[0].value,
            isVerified: true,
            provider: 'google',
            role: 'buyer', // Default role
          });
          await user.save();
        }

        return done(null, user);
      } catch (err) {
        return done(err, null);
      }
    }
  )
);

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

module.exports = passport;