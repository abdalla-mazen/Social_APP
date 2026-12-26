export const REQUEST_OTP_SCRIPT = `
  local banned = redis.call("TTL", KEYS[1])

  if banned > 0 then
    return {0, banned}
  end

  local cooldown = redis.call("TTL", KEYS[2])

  if cooldown > 0 then
    return {1, cooldown}
  end

  local trials = tonumber(redis.call("GET", KEYS[3]) or "0")
  local maxTrials = tonumber(ARGV[1])

  if trials >= maxTrials then
    redis.call("SET", KEYS[1], "1", "EX", ARGV[2])
    redis.call("DEL", KEYS[3])

    return {2, tonumber(ARGV[2])}
  end

  trials = redis.call("INCR", KEYS[3])

  if trials == 1 then
    redis.call("EXPIRE", KEYS[3], ARGV[3])
  end

  redis.call("SET", KEYS[2], "1", "EX", ARGV[4])

  return {3, trials}
`;
