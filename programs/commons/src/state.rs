use anchor_lang::prelude::*;

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq, InitSpace)]
pub enum EscrowStatus {
    Funded,
    Released,
    Refunded,
}

/// One escrow per order. The SOL is held in this account itself.
#[account]
#[derive(InitSpace)]
pub struct Escrow {
    pub buyer: Pubkey,
    pub seller: Pubkey,
    pub order_id: u64,
    pub amount: u64,    // lamports
    pub deadline: i64,  // unix time; after this the buyer can reclaim
    pub status: EscrowStatus,
    pub bump: u8,
}