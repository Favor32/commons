export type Lang = "en" | "pcm";

export const safetySteps: Record<Lang, { title: string; body: string }[]> = {
  en: [
    {
      title: "You pay into a locked box",
      body: "Your money goes into a protected account on Solana. The seller cannot touch it yet.",
    },
    {
      title: "The seller does the work",
      body: "The seller can see your money is there, so they have a real reason to deliver.",
    },
    {
      title: "You approve, they get paid",
      body: "Only you can release the money. If the work never comes, you can get your money back after the deadline.",
    },
  ],
  pcm: [
    {
      title: "You put money inside locked box",
      body: "Your money go enter one safe account for Solana. Seller no fit touch am yet.",
    },
    {
      title: "Seller go do the work",
      body: "Seller fit see say the money dey there, so e get real reason to deliver.",
    },
    {
      title: "You talk say e good, then dem collect money",
      body: "Na only you fit release the money. If work no come, you fit collect your money back when the time don pass.",
    },
  ],
};

export const glossary: Record<Lang, { term: string; body: string }[]> = {
  en: [
    {
      term: "Wallet",
      body: "A wallet is like your account number and PIN in one app. The address is the account number, and it is safe to share so people can pay you. The secret words are the PIN. Never give them to anyone. COMMONS will never ask for them.",
    },
    {
      term: "Escrow",
      body: "Escrow means a third party holds the money until both sides are happy. Here the third party is a program on Solana, not a person or a company, so nobody can run away with your money.",
    },
    {
      term: "Network fee",
      body: "Every Solana payment has a very small fee, paid to the computers that run the network. Your wallet shows it to you before you approve.",
    },
    {
      term: "The public receipt",
      body: "Every payment leaves a public record that anyone can check on Solana Explorer. It shows the amount and the time, but not your name.",
    },
    {
      term: "Test money",
      body: "COMMONS is running on Devnet, Solana's practice network. The SOL here is test money with no real value, so you can learn without any risk.",
    },
  ],
  pcm: [
    {
      term: "Wallet",
      body: "Wallet na like your account number and PIN inside one app. The address na the account number, you fit share am make people pay you. The secret words na the PIN. No give am to anybody. COMMONS no go ever ask you for am.",
    },
    {
      term: "Escrow",
      body: "Escrow mean say one third party go hold the money until both side dey happy. For here, the third party na program for Solana, e no be person or company, so nobody fit run with your money.",
    },
    {
      term: "Network fee",
      body: "Every Solana payment get one very small fee wey dem dey pay the computers wey dey run the network. Your wallet go show you before you approve.",
    },
    {
      term: "The public receipt",
      body: "Every payment dey leave public record wey anybody fit check for Solana Explorer. E dey show the amount and the time, but e no dey show your name.",
    },
    {
      term: "Test money",
      body: "COMMONS dey run for Devnet, wey be Solana practice network. The SOL wey dey here na test money, e no get real value, so you fit learn without any risk.",
    },
  ],
};