import { screen } from '@testing-library/react-native';
import { fireEvent } from '@testing-library/react-native';

import ProfileLayout from '@/app/profile/_layout';
import ProfileScreen from '@/app/profile/index';
import SignUpScreen from '@/app/profile/sign-up';
import { supabase } from '@/auth/supabase';

import { fakeAuth } from './fake-supabase';
import { mockApi, renderApp } from './test-utils';

const routes = {
  'profile/_layout': ProfileLayout,
  'profile/index': ProfileScreen,
  'profile/sign-up': SignUpScreen,
};

beforeEach(() => mockApi({}));
afterEach(() => fakeAuth.reset());

describe('sign in', () => {
  it('asks for both fields before calling Supabase', async () => {
    await renderApp(routes, '/profile');
    await fireEvent.press(await screen.findByTestId('sign-in'));
    expect(screen.getByText('Enter your email and password.')).toBeOnTheScreen();
  });

  it('explains a wrong password in plain words and keeps what was typed', async () => {
    fakeAuth.failNext('invalid_credentials', 'Invalid login credentials');
    await renderApp(routes, '/profile');
    await fireEvent.changeText(await screen.findByTestId('sign-in-email'), 'ann@example.com');
    await fireEvent.changeText(screen.getByTestId('sign-in-password'), 'wrong-pass');
    await fireEvent.press(screen.getByTestId('sign-in'));

    expect(await screen.findByText('Wrong email or password.')).toBeOnTheScreen();
    expect(screen.getByTestId('sign-in-email').props.value).toBe('ann@example.com');
  });

  it('shows the account after signing in, and the form again after signing out', async () => {
    await renderApp(routes, '/profile');
    await fireEvent.changeText(await screen.findByTestId('sign-in-email'), 'Ann@Example.com ');
    await fireEvent.changeText(screen.getByTestId('sign-in-password'), 'right-pass');
    await fireEvent.press(screen.getByTestId('sign-in'));

    expect(await screen.findByTestId('account-email')).toHaveTextContent('ann@example.com');
    expect(screen.getByText('Ann Smith')).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('sign-out'));
    expect(await screen.findByTestId('sign-in')).toBeOnTheScreen();
  });
});

describe('sign up', () => {
  it('checks the password length on the phone', async () => {
    await renderApp(routes, '/profile/sign-up');
    await fireEvent.changeText(await screen.findByTestId('sign-up-name'), 'Ann Smith');
    await fireEvent.changeText(screen.getByTestId('sign-up-email'), 'ann@example.com');
    await fireEvent.changeText(screen.getByTestId('sign-up-password'), 'short');
    await fireEvent.press(screen.getByTestId('sign-up'));

    expect(screen.getByText('The password needs at least 8 characters.')).toBeOnTheScreen();
    expect(supabase.auth.signUp).not.toHaveBeenCalled();
  });

  it('sends the name with the account and asks to confirm the email', async () => {
    await renderApp(routes, '/profile/sign-up');
    await fireEvent.changeText(await screen.findByTestId('sign-up-name'), ' Ann Smith ');
    await fireEvent.changeText(screen.getByTestId('sign-up-email'), 'Ann@Example.com');
    await fireEvent.changeText(screen.getByTestId('sign-up-password'), 'long-enough');
    await fireEvent.press(screen.getByTestId('sign-up'));

    expect(await screen.findByText('Check your inbox')).toBeOnTheScreen();
    expect(supabase.auth.signUp).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'ann@example.com',
        options: expect.objectContaining({ data: { full_name: 'Ann Smith' } }),
      }),
    );
  });

  it('says when the email already has an account', async () => {
    fakeAuth.failNext('user_already_exists');
    await renderApp(routes, '/profile/sign-up');
    await fireEvent.changeText(await screen.findByTestId('sign-up-name'), 'Ann Smith');
    await fireEvent.changeText(screen.getByTestId('sign-up-email'), 'ann@example.com');
    await fireEvent.changeText(screen.getByTestId('sign-up-password'), 'long-enough');
    await fireEvent.press(screen.getByTestId('sign-up'));

    expect(
      await screen.findByText('An account with this email already exists. Sign in instead.'),
    ).toBeOnTheScreen();
  });
});
