import { screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import HomeScreen from '@/app/(home)/index';
import TabStackLayout from '@/app/(home)/_layout';
import BookingsScreen from '@/app/bookings/index';
import ProfileScreen from '@/app/profile/index';

describe('tab screens', () => {
  it('shows the portfolio demo notice on the home screen', async () => {
    await renderRouter({ _layout: TabStackLayout, index: HomeScreen });
    expect(await screen.findByText(/Portfolio demo/)).toBeOnTheScreen();
  });

  it('renders the bookings screen', async () => {
    await renderRouter({ _layout: TabStackLayout, index: BookingsScreen });
    expect(await screen.findByTestId('bookings-screen')).toBeOnTheScreen();
  });

  it('renders the profile screen', async () => {
    await renderRouter({ _layout: TabStackLayout, index: ProfileScreen });
    expect(await screen.findByTestId('profile-screen')).toBeOnTheScreen();
  });
});
