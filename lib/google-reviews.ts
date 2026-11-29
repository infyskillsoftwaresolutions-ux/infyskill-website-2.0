// InfySkill EduTech on Google (Visakhapatnam). Update the rating and count every few months.
// Reviews are copied word for word from the Google profile (all 5 stars).

export const googleRating = {
  rating: 4.7,
  count: 154,
  updated: 'November 2026',
};

export type GoogleReview = { name: string; text: string; topic: string };

export const googleReviews: GoogleReview[] = [
  {
    name: 'Balu Kunchala',
    topic: 'AI/ML training',
    text: 'Excellent AI/ML training by Samara Simha Reddy Sir at our SV College. The concepts were explained clearly with practical examples and real-world applications. The sessions were interactive, informative, and very helpful for students. Thank you InfySkill EduTech for providing such a valuable learning experience.',
  },
  {
    name: 'Lahari Chinthala',
    topic: 'Python programming',
    text: 'Python programming classes are very clear and easy to understand, which helps me learn faster. Thank you for explaining with simple examples.Your way of teaching Python makes concepts simple and practical. I am gaining good confidence in writing programs.',
  },
  {
    name: 'Dhana Lakshmi',
    topic: 'Python course',
    text: 'Before starting this python course, we have zero knowledge about programming and coding. But after doing this course we had seen a lot of improvement in our knowledge. Now we are able to coding.Thanks for their support towards us.',
  },
];
