from app.masking import mask_data, mask_text


def test_nric_masked():
    assert mask_text("NRIC: S1234567A") == "NRIC: S****567A"
    assert mask_text("fin t7654321z") == "fin T****321Z"


def test_bank_account_masked_keeps_last_four():
    assert mask_text("Acct 123-45678-9 DBS") == "Acct *****6789 DBS"
    assert mask_text("card 4111 1111 1111 1111") == "card ************1111"


def test_phone_date_and_amount_untouched():
    text = "Call 6123 4567 or 91234567 by 2026-12-19. Pay $1,240.50."
    assert mask_text(text) == text


def test_mask_data_recurses():
    data = {"a": ["S1234567A", {"b": "123456789012"}], "n": 5}
    assert mask_data(data) == {"a": ["S****567A", {"b": "********9012"}], "n": 5}


def test_hotlines_dates_and_times_untouched():
    for text in ("Call HDB Branch at 1800-225-5432", "Call 1800 225 5432", "+65 6123 4567",
                 "Pay by 2026-12-22 5pm", "Call 6123 4567 9am to 5pm", "Open 6123 4567 10:00"):
        assert mask_text(text) == text


def test_account_at_end_of_sentence_still_masked():
    assert mask_text("Account 123456789012.") == "Account ********9012."


def test_ids_and_hashes_not_masked():
    key = "0123456789abcdef" * 4  # a hash with a long digit run
    data = {"id": "x123456789", "image_key": key, "read": {"letter_id": "123456789", "note": "123456789012"}}
    assert mask_data(data) == {"id": "x123456789", "image_key": key,
                               "read": {"letter_id": "123456789", "note": "********9012"}}
