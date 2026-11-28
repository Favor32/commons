use anchor_lang::prelude::*;

use crate::{
    constants::*,
    error::ErrorCode,
    state::{Escrow, EscrowStatus},
};

#[derive(Accounts)]
#[instruction(order_id: u64)]
pub struct FundEscrow<'info> {
    #[account(mut)]
    pub buyer: Signer<'info>,

    /// CHECK: only used as the seller's address. It never signs and we read no data from it.
    pub seller: UncheckedAccount<'info>,

    #[account(
        init,
        payer = buyer,
        space = 8 + Escrow::INIT_SPACE,
        seeds = [ESCROW_SEED, buyer.key().as_ref(), seller.key().as_ref(), &order_id.to_le_bytes()],
        bump
    )]
    pub escrow: Account<'info, Escrow>,

    pub system_program: Program<'info, System>,
}

pub fn handle_fund_escrow(
    ctx: Context<FundEscrow>,
    order_id: u64,
    amount: u64,
    deadline: i64,
) -> Result<()> {
    require!(amount > 0, ErrorCode::InvalidAmount);
    require_keys_neq!(
        ctx.accounts.buyer.key(),
        ctx.accounts.seller.key(),
        ErrorCode::BuyerIsSeller
    );
    let now = Clock::get()?.unix_timestamp;
    require!(deadline > now, ErrorCode::DeadlineInPast);

    {
        let escrow = &mut ctx.accounts.escrow;
        escrow.buyer = ctx.accounts.buyer.key();
        escrow.seller = ctx.accounts.seller.key();
        escrow.order_id = order_id;
        escrow.amount = amount;
        escrow.deadline = deadline;
        escrow.status = EscrowStatus::Funded;
        escrow.bump = ctx.bumps.escrow;
    }

    let cpi_accounts = anchor_lang::system_program::Transfer {
        from: ctx.accounts.buyer.to_account_info(),
        to: ctx.accounts.escrow.to_account_info(),
    };
    let cpi_ctx = CpiContext::new(anchor_lang::system_program::ID, cpi_accounts);
    anchor_lang::system_program::transfer(cpi_ctx, amount)?;

    msg!("Escrow funded: {} lamports for order {}", amount, order_id);
    Ok(())
}