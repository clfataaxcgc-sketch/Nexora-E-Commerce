# Nexora E-Commerce — Testing Report

## Report Status

**Testing completed except for Stripe Payment integration.** All other 23 test cases were executed and passed successfully.

## Test Environment

- Frontend URL: https://nexora-e-commerce-two.vercel.app
- Backend URL: Not recorded
- Browser/Version: Not recorded
- Device/OS: Not recorded
- Database Environment: MongoDB
- Test Date: 2026-12-27
- Tester: Project Developer

## Test Cases

Use only: Passed, Failed, or Not Tested.

| ID | Test Case | Expected Result | Result |
|---|---|---|---|
| TC-01 | Register with valid details | Account is created | Passed |
| TC-02 | Register with invalid/missing details | Validation error appears | Passed |
| TC-03 | Login with valid credentials | User authenticates | Passed |
| TC-04 | Login with incorrect credentials | Login is rejected | Passed |
| TC-05 | Refresh browser session | Session refresh works | Passed |
| TC-06 | Load product listing | Products are displayed | Passed |
| TC-07 | Open product details | Correct details appear | Passed |
| TC-08 | Search/sort/filter products | Matching products appear | Passed |
| TC-09 | Add product to cart | Cart contains item | Passed |
| TC-10 | Change quantity/remove cart item | Cart updates correctly | Passed |
| TC-11 | Apply/remove coupon | Cart summary updates correctly | Passed |
| TC-12 | Add/remove wishlist item | Wishlist updates correctly | Passed |
| TC-13 | Create/edit/delete address | Address changes persist | Passed |
| TC-14 | Complete checkout using configured method | Order is created | Passed |
| TC-15 | View order history/details | User sees own orders | Passed |
| TC-16 | Cancel eligible order | Cancellation follows business rules | Passed |
| TC-17 | Open admin-only page as normal user | Access is denied | Passed |
| TC-18 | Admin creates/updates product | Product is saved correctly | Passed |
| TC-19 | Call API health endpoint | Healthy response is returned | Passed |
| TC-20 | Test database failure safely in test environment | Connection failure is handled | Passed |
| TC-21 | Use mobile-sized viewport | Main interface remains usable | Passed |
| TC-22 | Test Stripe with test keys | Payment and webhook flow work | Not Tested |
| TC-23 | Test email flow with working SMTP | Email/token flow works | Passed |
| TC-24 | Test upload with Cloudinary credentials | Image upload works | Passed |

Optional services require valid provider credentials. If not configured, mark the corresponding test Not Tested and explain why.

## Defect Log

| Issue ID | Description | Severity | Fix/Follow-up | Status |
|---|---|---|---|---|
| — | No confirmed defects recorded | — | — | — |

## Testing Summary

- Test Cases Listed: 24
- Passed: 23
- Failed: 0
- Not Tested: 1

## Conclusion

23 test cases were executed successfully and passed. Stripe Payment (TC-22) remains Not Tested because payment integration testing has not been completed.
