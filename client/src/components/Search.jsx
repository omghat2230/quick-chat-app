import { IoSearch } from "react-icons/io5";

const Search = ({searchKey , setSearchKey}) => {
  return (
    <div className="relative mb-5">
      <input 
      className="w-full h-10 px-5 pr-12 border border-gray-300 rounded-full text-zinc-800 outline-none"
      type="text" 
      placeholder="Search here.."
      value={searchKey}
      onChange={(e) =>setSearchKey(e.target.value)}
      />
      <IoSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-2xl text-red-500 cursor-pointer "/>
    </div>

  )
}

export default Search
