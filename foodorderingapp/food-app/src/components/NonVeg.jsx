import './Food.css';

function NonVeg() {
  const nonVegItems = [
    {
      id: 1,
      name: 'Chicken Biryani',
      description: 'Aromatic chicken biryani',
      price: 280,
      image: 'https://images.unsplash.com/photo-1563379091339-03246963d96c?w=500',
    },
    {
      id: 2,
      name: 'Chicken Burger',
      description: 'Grilled chicken burger',
      price: 180,
      image: 'https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=500',
    },
    {
      id: 3,
      name: 'Chicken Curry',
      description: 'Spicy chicken curry',
      price: 250,
      image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=500',
    },
    {
      id: 4,
      name: 'Fish Fry',
      description: 'Crispy fried fish',
      price: 220,
      image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=500',
    },
  ];

  return (
    <div className="food-page">
      <h1>Non-Vegetarian Food</h1>

      <div className="food-grid">
        {nonVegItems.map((food) => (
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

export default NonVeg;