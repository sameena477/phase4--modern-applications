import './Food.css';

function Veg() {
  const vegItems = [
    {
      id: 1,
      name: 'Paneer Butter Masala',
      description: 'Creamy paneer curry',
      price: 220,
      image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=500',
    },
    {
      id: 2,
      name: 'Veg Pizza',
      description: 'Pizza with fresh vegetables',
      price: 250,
      image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500',
    },
    {
      id: 3,
      name: 'Veg Fried Rice',
      description: 'Rice with fresh vegetables',
      price: 180,
      image: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=500',
    },
    {
      id: 4,
      name: 'Masala Dosa',
      description: 'Crispy dosa with potato filling',
      price: 120,
      image: 'https://images.unsplash.com/photo-1589301760014-d929f3978f10?w=500',
    },
  ];

  return (
    <div className="food-page">
      <h1>Vegetarian Food</h1>

      <div className="food-grid">
        {vegItems.map((food) => (
          <div className="food-card" key={food.id}>
            <img src={food.image} alt={food.name} />
            <h2>{food.name}</h2>
            <p>{food.description}</p>
            <h3>₹{food.price}</h3>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Veg;