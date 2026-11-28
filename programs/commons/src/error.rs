use anchor_lang::prelude::*;

#[error_code]
pub enum ErrorCode {
    #[msg("Amount must be greater than zero")]
    InvalidAmount,
    #[msg("Buyer and seller must be different accounts")]
    BuyerIsSeller,
    #[msg("Deadline must be in the future")]
    DeadlineInPast,
    #[msg("This escrow is not in the funded state")]
    NotFunded,
    #[msg("You are not allowed to refund this escrow right now")]
    RefundNotAllowed,
    #[msg("Wrong buyer account")]
    WrongBuyer,
    #[msg("Wrong seller account")]
    WrongSeller,
}
