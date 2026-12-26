# Nexora E-Commerce — Testing Report

## Report status

**Test execution pending.** This is a manual checklist based on project features and backend routes. It does not claim that tests have already passed. Update each result and add evidence after executing the test in the actual environment.

## Test environment
- Frontend URL: __________________________
- Backend URL: ___________________________
- Browser/version: _______________________
- Device/OS: _____________________________
- Database environment: __________________
- Test date: _____________________________
- Tester: ________________________________

## Test cases

Use only: **Passed**, **Failed**, or **Not Tested**.

| ID | Test case | Expected result | Result |
|---|---|---|---|
| TC-01 | Register with valid details | Account is created | Not Tested |
| TC-02 | Register with invalid/missing details | Validation error appears | Not Tested |
| TC-03 | Login with valid credentials | User authenticates | Not Tested |
| TC-04 | Login with incorrect credentials | Login is rejected | Not Tested |
| TC-05 | Refresh browser session | Session refresh works | Not Tested |
| TC-06 | Load product listing | Products are displayed | Not Tested |
| TC-07 | Open product details | Correct details appear | Not Tested |
| TC-08 | Search/sort/filter products | Matching products appear | Not Tested |
| TC-09 | Add product to cart | Cart contains item | Not Tested |
| TC-10 | Change quantity/remove cart item | Cart updates correctly | Not Tested |
| TC-11 | Apply/remove coupon | Cart summary updates correctly | Not Tested |
| TC-12 | Add/remove wishlist item | Wishlist updates correctly | Not Tested |
| TC-13 | Create/edit/delete address | Address changes persist | Not Tested |
| TC-14 | Complete checkout using configured method | Order is created | Not Tested |
| TC-15 | View order history/details | User sees own orders | Not Tested |
| TC-16 | Cancel eligible order | Cancellation follows business rules | Not Tested |
| TC-17 | Open admin-only page as normal user | Access is denied | Not Tested |
| TC-18 | Admin creates/updates product | Product is saved correctly | Not Tested |
| TC-19 | Call API health endpoint | Healthy response is returned | Not Tested |
| TC-20 | Test database failure safely in test environment | Connection failure is handled | Not Tested |
| TC-21 | Use mobile-sized viewport | Main interface remains usable | Not Tested |
| TC-22 | Test Stripe with test keys | Payment and webhook flow work | Not Tested |
| TC-23 | Test email flow with working SMTP | Email/token flow works | Not Tested |
| TC-24 | Test upload with Cloudinary credentials | Image upload works | Not Tested |

Optional services require valid provider credentials. If not configured, mark the corresponding test Not Tested and explain why.

## Defect log

| Issue ID | Description | Severity | Fix/follow-up | Status |
|---|---|---|---|---|
| — | Record issues found during real testing | — | — | — |

## Initial summary

- Test cases listed: 24
- Passed: 0 confirmed
- Failed: 0 confirmed
- Not Tested: 24

These are initial checklist counts only, not a statement that the application passed or failed.

## Conclusion

Execute the tests, update each result, and attach genuine screenshots or logs where appropriate before presenting this as a completed testing report.
