// One line of texture per menu section — small enough to not read as
// filler copy, specific enough to sound like someone who actually runs
// the kitchen wrote it. Matched by keyword against the category name
// (fetched dynamically from the backend) rather than a fixed id, so it
// degrades gracefully to a generic line for any category that doesn't
// match (e.g. a future "Desserts").
export function categoryBlurb(categoryName: string): string {
  const name = categoryName.toLowerCase();
  if (name.includes("ramen")) {
    return "Broths simmered daily, noodles cooked to order. Nothing sits and waits.";
  }
  if (name.includes("side")) {
    return "Small plates to share while the broth finishes.";
  }
  if (name.includes("drink")) {
    return "Cold, simple, and built to cut through the richness.";
  }
  return "A few more things worth ordering.";
}
