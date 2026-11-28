pub mod constants;
pub mod error;
pub mod instructions;
pub mod state;

use anchor_lang::prelude::*;

pub use constants::*;
pub use instructions::*;
pub use state::*;

declare_id!("DRuMZ4yKB8XtGwXdoGYG6NmCp389mkKuS1MWu4XsSv3D");

#[program]
pub mod commons {
    use super::*;

    pub fn fund_escrow(
        ctx: Context<FundEscrow>,
        order_id: u64,
        amount: u64,
        deadline: i64,
    ) -> Result<()> {
        crate::instructions::fund_escrow::handle_fund_escrow(ctx, order_id, amount, deadline)
    }

    pub fn release_payment(ctx: Context<ReleasePayment>) -> Result<()> {
        crate::instructions::release_payment::handle_release_payment(ctx)
    }

    pub fn refund_payment(ctx: Context<RefundPayment>) -> Result<()> {
        crate::instructions::refund_payment::handle_refund_payment(ctx)
    }
}