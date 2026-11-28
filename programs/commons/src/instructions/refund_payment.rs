use anchor_lang::prelude::*;

use crate::{
    constants::*,
    error::ErrorCode,
    state::{Escrow, EscrowStatus},
};

#[derive(Accounts)]
pub struct RefundPayment<'info> {
    pub caller: Signer<'info>,

        /// CHECK: the `address` constraint above forces this to equal the buyer
    /// stored in the escrow. We only add lamports to it and read no data.
    #[account(mut, address = escrow.buyer @ ErrorCode::WrongBuyer)]
    pub buyer: UncheckedAccount<'info>,

    #[account(
        mut,
        seeds = [ESCROW_SEED, escrow.buyer.as_ref(), escrow.seller.as_ref(), &escrow.order_id.to_le_bytes()],
        bump = escrow.bump
    )]
    pub escrow: Account<'info, Escrow>,
}

pub fn handle_refund_payment(ctx: Context<RefundPayment>) -> Result<()> {
    let escrow = &ctx.accounts.escrow;
    require!(escrow.status == EscrowStatus::Funded, ErrorCode::NotFunded);

    let caller = ctx.accounts.caller.key();
    let now = Clock::get()?.unix_timestamp;
    let seller_refunds = caller == escrow.seller;
    let buyer_reclaims = caller == escrow.buyer && now >= escrow.deadline;
    require!(seller_refunds || buyer_reclaims, ErrorCode::RefundNotAllowed);

    let amount = escrow.amount;
    ctx.accounts.escrow.sub_lamports(amount)?;
    ctx.accounts.buyer.add_lamports(amount)?;
    ctx.accounts.escrow.status = EscrowStatus::Refunded;

    msg!("Refunded {} lamports to the buyer", amount);
    Ok(())
}