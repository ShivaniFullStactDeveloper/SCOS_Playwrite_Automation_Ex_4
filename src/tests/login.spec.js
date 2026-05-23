import { test, expect } from '@playwright/test';

// ======================================================
// SCOS / MentrixOS FULL AUTOMATION SUITE (TC_01 - TC_36)
// Based on updated test sheet :contentReference[oaicite:0]{index=0}
// ======================================================

const BASE_URL = 'http://localhost:3001';

// ---------------- COMMON HELPERS ----------------
async function gotoLogin(page) {
  await page.goto(BASE_URL);

  // Page load wait
  await page.waitForTimeout(2000);
}

async function darkMode(page) {
  await page.locator('.top-right-icons .icon-btn').nth(1).click();
  await page.waitForTimeout(2000);
}

async function login(page, email, password) {
  await page.getByPlaceholder('Email').fill(email);
  await page.waitForTimeout(2000);

  await page.getByPlaceholder('Password').fill(password);
  await page.waitForTimeout(2000);

  await page.locator('.continue-btn').click();
  await page.waitForTimeout(2000);
}

// ======================================================
// TC_01 Empty Email Field
// ======================================================
test('TC_01 Empty Email Field', async ({ page }) => {

  await gotoLogin(page);
  await darkMode(page);

  await page.getByPlaceholder('Password').fill('Admin@123');
  await page.waitForTimeout(2000);

  await expect(page.locator('.continue-btn')).toBeDisabled();

});

// ======================================================
// TC_02 Empty Password Field
// ======================================================
test('TC_02 Empty Password Field', async ({ page }) => {

  await gotoLogin(page);

  await page.getByPlaceholder('Email').fill('a@scos.com');
  await page.waitForTimeout(2000);

  await expect(page.locator('.continue-btn')).toBeDisabled();

});

// ======================================================
// TC_03 Both Fields Empty
// ======================================================
test('TC_03 Both Fields Empty', async ({ page }) => {

  await gotoLogin(page);

  await expect(page.locator('.continue-btn')).toBeDisabled();

});

// ======================================================
// TC_04 Invalid Email Format
// ======================================================
test('TC_04 Invalid Email Format', async ({ page }) => {

  await gotoLogin(page);

  await login(page, 'abc@gmail', 'Admin@123');

  await expect(page.locator('.error-msg')).toContainText('Invalid email or password');

});

// ======================================================
// TC_05 Trim Spaces in Email
// ======================================================
test('TC_05 Trim Spaces in Email', async ({ page }) => {

  await gotoLogin(page);

  await login(page, ' abc@test.com ', 'Admin@123');

  await expect(page.locator('.error-msg')).toContainText('Invalid email or password');

});

// ======================================================
// TC_06 Invalid Password Format
// ======================================================
test('TC_06 Invalid Password Format', async ({ page }) => {

  await gotoLogin(page);

  await login(page, 'a@scos.com', '123');

  await expect(page.locator('.error-msg')).toContainText('Invalid email or password');

});

// ======================================================
// TC_07 Invalid Credentials
// ======================================================
// test('TC_07 Invalid Credentials', async ({ page }) => {

//   await gotoLogin(page);

//   await login(page, 'wrong@scos.com', 'Wrong@123');

//   await expect(page.locator('.error-msg')).toContainText('Invalid email or password');
//    await page.waitForTimeout(2000);

// });

// ======================================================
// TC_08 Special Character Email
// ======================================================
test('TC_08 Special Character Email', async ({ page }) => {

  await gotoLogin(page);

  await login(page, 'testgmail.com', 'Admin@123');

  await expect(page.locator('.error-msg')).toContainText('Invalid email or password');

});

// ======================================================
// TC_09 Password Visibility Toggle
// ======================================================
test('TC_09 Password Visibility Toggle', async ({ page }) => {

  await page.goto('http://localhost:3001');
  await page.waitForTimeout(2000);

  // Enter password
  await page.getByPlaceholder('Password').fill('Admin@123');
  await page.waitForTimeout(2000);

  const passwordField = page.getByPlaceholder('Password');

  // Default hidden
  await expect(passwordField).toHaveAttribute('type', 'password');

  // Click eye icon
  await page.locator('svg').last().click();
  await page.waitForTimeout(2000);

  // Visible
  await expect(passwordField).toHaveAttribute('type', 'text');

  // Click again
  await page.locator('svg').last().click();
  await page.waitForTimeout(2000);

  // Hidden again
  await expect(passwordField).toHaveAttribute('type', 'password');

});

// ======================================================
// TC_10 Button Enable Logic
// ======================================================
test('TC_10 Button Enable Logic', async ({ page }) => {

  await gotoLogin(page);

  await expect(page.locator('.continue-btn')).toBeDisabled();

  await page.getByPlaceholder('Email').fill('a@scos.com');
  await page.waitForTimeout(2000);

  await expect(page.locator('.continue-btn')).toBeDisabled();

  await page.getByPlaceholder('Password').fill('Admin@123');
  await page.waitForTimeout(2000);

  await expect(page.locator('.continue-btn')).toBeEnabled();

});

// ======================================================
// TC_11 Generic Login Failure
// ======================================================
test('TC_11 Generic Login Failure', async ({ page }) => {

  await gotoLogin(page);

  await login(page, 'wrong@scos.com', 'Wrong@123');

  await expect(page.locator('.error-msg')).toContainText('Invalid credential');
  await page.waitForTimeout(2000);


});

// ======================================================
// TC_12 Login Success
// ======================================================
test('TC_12 Login Success', async ({ page }) => {

  await gotoLogin(page);
  await darkMode(page);

  await login(page, 'a@scos.com', 'Admin@123');

  await expect(page).toHaveURL(/dashboard|institutes|roles/, {
    timeout: 30000
  });
  await page.waitForTimeout(2000);
});

// ======================================================
// TC_13 Session Persistence
// ======================================================
test('TC_13 Session Persistence', async ({ page }) => {

  await gotoLogin(page);

  await login(page, 'max@scos.com', 'Admin@123');

  // VALID LOGIN FLOW
  await expect(page).toHaveURL(/dashboard|institutes|roles/, {
    timeout: 30000
  });

  // Refresh
  await page.reload();
  await page.waitForTimeout(3000);

  // Session should persist
  await expect(page).toHaveURL(/dashboard|institutes|roles/);

});

// ======================================================
// TC_14 Logout
// ======================================================
test('TC_14 Logout', async ({ page }) => {

  await gotoLogin(page);

  await login(page, 'max@scos.com', 'Admin@123');

  await page.waitForTimeout(5000);

  await page.getByText(/logout/i).click();
  await page.waitForTimeout(3000);

});

// ======================================================
// TC_15 Back After Logout
// ======================================================
test('TC_15 Back After Logout', async ({ page }) => {

  await gotoLogin(page);

  await login(page, 'max@scos.com', 'Admin@123');

  await page.getByText(/logout/i).click();
  await page.waitForTimeout(3000);

  await page.goBack();
  await page.waitForTimeout(3000);

  await expect(page).not.toHaveURL(/dashboard/);
  await page.waitForTimeout(3000);

});

// ======================================================
// TC_16 Dark Mode Toggle
// ======================================================
test('TC_16 Dark Mode Toggle', async ({ page }) => {

  await gotoLogin(page);

  await page.locator('.top-right-icons .icon-btn').nth(1).click();
  await page.waitForTimeout(2000);

  await expect(page.locator('body')).toHaveClass(/dark/);

});

// ======================================================
// TC_17 Light Mode Toggle
// ======================================================
test('TC_17 Light Mode Toggle', async ({ page }) => {

  await gotoLogin(page);

  const themeBtn = page.locator('.top-right-icons .icon-btn').nth(1);

  await themeBtn.click();
  await page.waitForTimeout(2000);

  await themeBtn.click();
  await page.waitForTimeout(2000);

  await expect(page.locator('body')).not.toHaveClass(/dark/);

});

// ======================================================
// TC_18 Theme Persistence
// ======================================================
test('TC_18 Theme Persistence', async ({ page }) => {

  await gotoLogin(page);

  await page.locator('.top-right-icons .icon-btn').nth(1).click();
  await page.waitForTimeout(2000);

  await page.reload();
  await page.waitForTimeout(3000);

  await expect(page.locator('body')).toHaveClass(/dark/);

});

// ======================================================
// TC_19 Search Institute
// ======================================================
test('TC_19 Search Institute', async ({ page }) => {

  await gotoLogin(page);

  await login(page, 'a@scos.com', 'Admin@123');

  await page.waitForURL(/institutes/, {
    timeout: 30000
  });
  await page.waitForTimeout(2000);

  await page.getByPlaceholder(/search/i).fill('North Park');
  await page.waitForTimeout(2000);

  await expect(page.locator('.institute-card')).toContainText('North Park');

});

// ======================================================
// TC_20 Select Institute
// ======================================================
test('TC_20 Select Institute', async ({ page }) => {

  await gotoLogin(page);

  await login(page, 'a@scos.com', 'Admin@123');

  await page.waitForURL(/institutes/, {
    timeout: 30000
  });
  await page.waitForTimeout(3000);

  await page.locator('.institute-card').first().click();
  await page.waitForTimeout(3000);

  await expect(page).toHaveURL(/roles|dashboard/);

});

// ======================================================
// TC_21 Change Institute
// ======================================================
test('TC_21 Change Institute', async ({ page }) => {

  await gotoLogin(page);

  // Use multi-institute + multi-role user
  await login(page, 'a@scos.com', 'Admin@123');

  // First page = Institutes
  await page.waitForURL(/institutes/, {
    timeout: 30000
  });

  await page.waitForTimeout(3000);

  // Select institute first
  await page.locator('.institute-card').first().click();

  // Now Role page should open
  await expect(page).toHaveURL(/roles/, {
    timeout: 30000
  });

  await page.waitForTimeout(3000);

  // Change institute
  await page.locator('.change-inst').click();

  await page.waitForTimeout(3000);

  // Back to institutes
  await expect(page).toHaveURL(/institutes/);

});

// ======================================================
// TC_22 Select Role
// ======================================================
test('TC_22 Select Role', async ({ page }) => {

  await gotoLogin(page);

  await login(page, 'arlo@scos.com', 'Admin@123');

  await page.waitForURL(/roles/, {
    timeout: 30000
  });

  await page.locator('.role-card').first().click();
  await page.waitForTimeout(3000);

  await expect(page).toHaveURL(/dashboard/);

});

// ======================================================
// TC_23 Multiple Click Prevention
// ======================================================
test('TC_23 Multiple Click Prevention', async ({ page }) => {

  await gotoLogin(page);

  await page.getByPlaceholder('Email').fill('max@scos.com');
  await page.waitForTimeout(2000);

  await page.getByPlaceholder('Password').fill('Admin@123');
  await page.waitForTimeout(2000);

  await page.locator('.continue-btn').dblclick();
  await page.waitForTimeout(2000);

  await expect(page.locator('.continue-btn')).toBeDisabled();

});

// ======================================================
// TC_24 Button Response Time
// ======================================================
test('TC_24 Button Response Time', async ({ page }) => {

  await gotoLogin(page);

  await page.getByPlaceholder('Email').fill('max@scos.com');
  await page.waitForTimeout(2000);
  await page.getByPlaceholder('Password').fill('Admin@123');
  await page.waitForTimeout(2000);
  const start = Date.now();

  await page.locator('.continue-btn').click();

  await page.waitForSelector('.overlay-loader');

  const end = Date.now();

  console.log('Response Time:', end - start);

});

// ======================================================
// TC_25 Loader Removal After Response
// ======================================================
test('TC_25 Loader Removal After Response', async ({ page }) => {

  await gotoLogin(page);

  await login(page, 'max@scos.com', 'Admin@123');

  await expect(page.locator('.overlay-loader')).not.toBeVisible();

});

// ======================================================
// TC_26 Page Load Speed
// ======================================================
test('TC_26 Page Load Speed', async ({ page }) => {

  const start = Date.now();

  await gotoLogin(page);

  const end = Date.now();

  console.log('Page Load Time:', end - start);

});

// ======================================================
// TC_27 Responsive Layout
// ======================================================
test('TC_27 Responsive Layout', async ({ page }) => {

  await page.setViewportSize({
    width: 375,
    height: 812
  });

  await gotoLogin(page);

  await expect(page.locator('.login-card')).toBeVisible();

});

// ======================================================
// TC_28 Single Institute + Single Role
// ======================================================
test('TC_28 Single Institute + Single Role', async ({ page }) => {

  await gotoLogin(page);

  await login(page, 'max@scos.com', 'Admin@123');

  await expect(page).toHaveURL(/dashboard/, {
    timeout: 30000
  });

});

// ======================================================
// TC_29 Multiple Institute + Single Role
// ======================================================
test('TC_29 Multiple Institute + Single Role', async ({ page }) => {

  await gotoLogin(page);

  await login(page, 'ethan@scos.com', 'Admin@123');

  await page.waitForURL(/institutes/, {
    timeout: 30000
  });
  await page.waitForTimeout(2000);

  await page.locator('.institute-card').first().click();

  await expect(page).toHaveURL(/dashboard/, {
    timeout: 30000
  });
  await page.waitForTimeout(2000);

});

// ======================================================
// TC_30 Single Institute + Multiple Role
// ======================================================
test('TC_30 Single Institute + Multiple Role', async ({ page }) => {

  await gotoLogin(page);

  await login(page, 'arlo@scos.com', 'Admin@123');

  await expect(page).toHaveURL(/roles/, {
    timeout: 30000
  });
  await page.waitForTimeout(2000);

  await page.locator('.role-card').first().click();
  await page.waitForTimeout(3000);

  await expect(page).toHaveURL(/dashboard/);

});

// ======================================================
// TC_31 Multiple Institute + Multiple Role
// ======================================================
test('TC_31 Multiple Institute + Multiple Role', async ({ page }) => {

  await gotoLogin(page);

  await login(page, 'a@scos.com', 'Admin@123');

  // Institutes page
  await page.waitForURL(/institutes/, {
    timeout: 30000
  });
  await page.waitForTimeout(2000);

  // Select institute
  await page.locator('.institute-card').first().click();

  // Roles page
  await expect(page).toHaveURL(/roles/, {
    timeout: 30000
  });
  await page.waitForTimeout(2000);

  // Select role
  await page.locator('.role-card').first().click();

  // Dashboard
  await expect(page).toHaveURL(/dashboard/, {
    timeout: 30000
  });
  await page.waitForTimeout(2000);
});

// ======================================================
// TC_32 No Institute Assigned
// ======================================================
test('TC_32 No Institute Assigned', async ({ page }) => {

  await gotoLogin(page);

  await login(page, 'leo@scos.com', 'Admin@123');

  await expect(page.locator('.error-msg')).toContainText('No institute assigned');

});

// ======================================================
// TC_33 Dashboard Greeting
// ======================================================
test('TC_33 Dashboard Greeting', async ({ page }) => {

  await gotoLogin(page);

  await login(page, 'max@scos.com', 'Admin@123');

  await expect(page).toHaveURL(/dashboard/, {
    timeout: 30000
  });

  await expect(page.locator('.dashboard-title h2')).toContainText(/Hi/i);

});

// ======================================================
// TC_34 Dashboard Cards
// ======================================================
test('TC_34 Dashboard Cards', async ({ page }) => {

  await gotoLogin(page);

  await login(page, 'max@scos.com', 'Admin@123');

  await expect(page).toHaveURL(/dashboard/, {
    timeout: 30000
  });

  // 4 dashboard cards
  await expect(page.locator('.dash-card')).toHaveCount(4);

});

// ======================================================
// TC_35 Footer Links
// ======================================================
test('TC_35 Footer Links', async ({ page }) => {

  await gotoLogin(page);

  // Terms
  const termsLink = page.getByText(/terms/i).first();

  if (await termsLink.count() > 0) {
    await termsLink.click();
    await page.waitForTimeout(2000);
  }

  // Privacy
  await page.goto('http://localhost:3001');

  const privacyLink = page.getByText(/privacy/i).first();

  if (await privacyLink.count() > 0) {
    await privacyLink.click();
    await page.waitForTimeout(2000);
  }

});

// ======================================================
// TC_36 Full Flow Validation
// ======================================================
test.only('TC_36 Full Flow Validation', async ({ page }) => {

  await gotoLogin(page);
  await darkMode(page);

  // Login
  await login(page, 'a@scos.com', 'Admin@123');

  // Institutes
  await page.waitForURL(/institutes/, {
    timeout: 30000
  });
  await page.waitForTimeout(2000);

  // await expect(page.locator('.institute-card').first()).toBeVisible();

  // Select institute
  await page.locator('.institute-card').first().click();

  // Roles
  await expect(page).toHaveURL(/roles/, {
    timeout: 30000
  });
  await page.waitForTimeout(2000);

  // Change institute
  await page.locator('.change-inst').click();

  await page.waitForTimeout(3000);

  // Back to institutes
  await expect(page).toHaveURL(/institutes/);
  await page.waitForTimeout(2000);  

  // Search institute
  await page.getByPlaceholder(/search/i).fill('Mount Carmel ');
  await page.waitForTimeout(2000);

  // Select institute
  await page.locator('.institute-card').first().click();

  // Roles
  await expect(page).toHaveURL(/roles/, {
    timeout: 30000
  });
  await page.waitForTimeout(2000);

  // Select role
  await page.locator('.role-card').first().click();

  // Dashboard
  await expect(page).toHaveURL(/dashboard/, {
    timeout: 30000
  });
  await page.waitForTimeout(2000);

  // Greeting
  await expect(page.locator('.dashboard-title h2')).toContainText(/Hi/i);

  // Cards
  await expect(page.locator('.dash-card')).toHaveCount(4);

  // Logout
  await page.getByText(/logout/i).click();
  await page.waitForTimeout(3000);

});