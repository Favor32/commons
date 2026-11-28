use anchor_lang::prelude::*;

use crate::{
    constants::*,
    error::ErrorCode,
    state::{Escrow, EscrowStatus},
};

#[derive(Accounts)]
pub struct ReleasePayment<'info> {
    pub buyer: Signer<'info>,

        /// CHECK: the `address` constraint above forces this to equal the seller
    /// stored in the escrow. We only add lamports to it and read no data.
    #[account(mut, address = escrow.seller @ ErrorCode::WrongSeller)]
    pub seller: UncheckedAccount<'info>,

    #[account(
        mut,
        seeds = [ESCROW_SEED, escrow.buyer.as_ref(), escrow.seller.as_ref(), &escrow.order_id.to_le_bytes()],
        bump = escrow.bump,
        has_one = buyer @ ErrorCode::WrongBuyer
    )]
    pub escrow: Account<'info, Escrow>,
}

pub fn handle_release_payment(ctx: Context<ReleasePayment>) -> Result<()> {
    require!(
        ctx.accounts.escrow.status == EscrowStatus::Funded,
        ErrorCode::NotFunded
    );
    let amount = ctx.accounts.escrow.amount;

    // The escrow account is owned by our program, so we move lamports directly.
    ctx.accounts.escrow.sub_lamports(amount)?;
    ctx.accounts.seller.add_lamports(amount)?;
    ctx.accounts.escrow.status = EscrowStatus::Released;

    msg!("Released {} lamports to the seller", amount);
    Ok(())
}